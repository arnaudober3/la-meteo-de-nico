import { describe, it, expect } from 'vitest'
import {
  bulletinError, dayError, dayName, isHidden, normalizeTime, oldNoteTitle, openBulletin,
  parseNumber, publishStatus, stepValue, toPayload, vigilanceError, withWeather,
} from './editor'

const TODAY = '2026-12-25'
const day = (p) => ({
  cond: 'Couvert', type: 'cloud', am: 'cloud', pm: 'cloud', min: 1, max: 5,
  pop: 0, wind: 10, windDir: 'N', reliability: null, ...p,
})
const bulletin = (p) => ({
  city: 'Mulhouse', region: 'Haut-Rhin', lastUpdate: '07:42', startDate: TODAY, advice: 'Couvrez-vous.',
  vigilances: [], days: Array.from({ length: 7 }, (_, i) => day({ max: 5 + i })), ...p,
})

describe('openBulletin', () => {
  it('starts an empty week when nothing was ever published', () => {
    const { origin, state } = openBulletin(null, TODAY)
    expect(origin).toBe('new')
    expect(state.vigilances).toEqual([])
    expect(state.days).toHaveLength(7)
    expect(state.days[0]).toMatchObject({ am: null, min: null, day: 'VEN', date: 25 })
  })

  it("moves an old bulletin to today, without its vigilances, and offers its note", () => {
    const vigilances = [{ level: 'jaune', pheno: 'vent', start: '', end: '' }]
    const editor = openBulletin(bulletin({ startDate: '2026-12-24', vigilances }), TODAY)
    expect(editor).toMatchObject({ origin: 'stale', previousDate: '2026-12-24', oldNote: true })
    expect(editor.state.startDate).toBe(TODAY)
    expect(editor.state.vigilances).toEqual([])
    expect(editor.state.days.map((d) => d.max)).toEqual([6, 7, 8, 9, 10, 11, null])
    expect(oldNoteTitle(editor)).toBe("Note d'hier")
    expect(publishStatus(editor, 'idle').text).toBe("Le site affiche encore le bulletin d'hier")
  })

  it('empties the week when the bulletin is more than seven days old', () => {
    const editor = openBulletin(bulletin({ startDate: '2026-12-10' }), TODAY)
    expect(editor.state.days.every((d) => d.am === null)).toBe(true)
    expect(oldNoteTitle(editor)).toBe('Note précédente')
  })

  it('migrates a legacy vigilance object and drops "none"', () => {
    const vigilance = { level: 'orange', pheno: 'vent', start: '', end: '' }
    const { state } = openBulletin(bulletin({ vigilances: undefined, vigilance }), TODAY)
    expect(state.vigilances).toEqual([vigilance])
    expect('vigilance' in state).toBe(false)
    const none = openBulletin(bulletin({ vigilances: undefined, vigilance: { level: 'none' } }), TODAY)
    expect(none.state.vigilances).toEqual([])
  })
})

describe('toPayload', () => {
  it('gives unfilled days the values the API requires, with an empty condition', () => {
    const { days } = toPayload(openBulletin(null, TODAY).state)
    expect(days[0]).toMatchObject({ cond: '', type: 'sun', am: 'sun', pm: 'sun', min: 0, max: 0, pop: 0, wind: 0 })
  })

  it('falls back to the weather name when the title was cleared', () => {
    const { days } = toPayload(bulletin({ days: [day({ cond: '  ', pop: null })] }))
    expect(days[0]).toMatchObject({ cond: 'Couvert', pop: 0 })
  })
})

describe('editing a day', () => {
  it('applies the first weather to the whole day, then keeps the most severe one', () => {
    const first = withWeather({ am: null, pm: null }, 'am', 'sun')
    expect(first).toEqual({ am: 'sun', pm: 'sun', type: 'sun', cond: 'Ensoleillé' })
    expect(withWeather(first, 'pm', 'snow')).toEqual({ am: 'sun', pm: 'snow', type: 'snow', cond: 'Neige' })
  })

  it('steps within the limits, an empty temperature starting from the other one', () => {
    expect(stepValue(day({ pop: 95 }), 'pop', 1)).toBe(100)
    expect(stepValue(day({ wind: 0 }), 'wind', -1)).toBe(0)
    expect(stepValue(day({ min: null, max: 7 }), 'min', 1)).toBe(7)
  })

  it('reads typed numbers and times', () => {
    expect(parseNumber('−3')).toBe(-3)
    expect(parseNumber('')).toBeNull()
    expect(['8', '830', '16h30', '1630', '25'].map(normalizeTime)).toEqual(['08:00', '08:30', '16:30', '16:30', '25'])
  })

  it('knows what the site hides, the wind showing earlier for today and tomorrow', () => {
    const d = day({ pop: 10, wind: 25 })
    expect(isHidden(d, 0, 'pop')).toBe(true)
    expect(isHidden(d, 1, 'wind')).toBe(false)
    expect(isHidden(d, 2, 'wind')).toBe(true)
  })
})

describe('checks', () => {
  it.each([
    [{}, ''],
    [{ min: 13, max: 3 }, 'le minimum dépasse le maximum.'],
    [{ max: 700 }, '700° est impossible.'],
    [{ max: null }, 'il manque une température.'],
    [{ am: null, pm: null }, 'il manque le temps.'],
    [{ type: 'snow', am: 'snow', pop: 0 }, 'il manque le risque de neige.'],
  ])('%o -> %s', (p, expected) => {
    expect(dayError(day(p))).toBe(expected)
  })

  it('names the day, then the vigilance', () => {
    const state = bulletin({ days: [day(), day({ min: 9 })], vigilances: [{ level: '', pheno: '', start: '', end: '' }] })
    expect(dayName(state, 1)).toBe('Demain')
    expect(bulletinError(state)).toBe('Demain : le minimum dépasse le maximum.')
    expect(bulletinError({ ...state, days: [day()] })).toBe('Vigilance : choisissez un niveau et un phénomène.')
    expect(vigilanceError({ level: 'jaune', pheno: 'vent', start: '25', end: '' })).toBe("l'heure est impossible.")
  })

  it('requires today, but not the following days', () => {
    const editor = openBulletin(null, TODAY)
    expect(publishStatus(editor, 'idle')).toMatchObject({ text: "Remplissez d'abord aujourd'hui", blocked: true })
    editor.state.days[0] = day()
    expect(publishStatus(editor, 'idle').blocked).toBe(false)
  })
})
