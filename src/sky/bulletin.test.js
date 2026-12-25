import { describe, it, expect } from 'vitest'
import { activeVigilances, addDays, degrees, isEvening, parisNow, readBulletin, rowColor } from './bulletin'
import { FORECAST } from '../test/forecastFixture'

const at = (iso, time = '09:00') => ({ iso, time })
const TODAY = '2026-12-23'
const withDay = (index, patch) => ({
  ...FORECAST,
  days: FORECAST.days.map((d, i) => (i === index ? { ...d, ...patch } : d)),
})
const hero = (patch) => readBulletin(withDay(0, patch), at(TODAY)).hero

describe('dates', () => {
  it('adds days across months, years and clock changes', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30')
  })

  it('reads the date and time in Paris, summer and winter', () => {
    expect(parisNow(new Date('2026-12-23T23:30:00Z'))).toEqual({ iso: '2026-12-24', time: '00:30' })
    expect(parisNow(new Date('2026-07-14T22:05:00Z'))).toEqual({ iso: '2026-07-15', time: '00:05' })
  })

  it('switches to the evening at 19:00', () => {
    expect(isEvening(at(TODAY, '18:59'))).toBe(false)
    expect(isEvening(at(TODAY, '19:00'))).toBe(true)
  })
})

describe('degrees', () => {
  it('uses a real minus sign, and never writes −0°', () => {
    expect(degrees(-2)).toBe('−2°')
    expect(degrees(7)).toBe('7°')
    expect(degrees(-0.4)).toBe('0°')
  })
})

describe('readBulletin: which day comes first', () => {
  it('puts today first during the day', () => {
    const b = readBulletin(FORECAST, at(TODAY))
    expect(b.hero.when).toBe("Aujourd'hui, mercredi 23 décembre")
    expect(b.hero.cond).toBe('Averses')
    expect(b.rows.map((r) => r.name)).toEqual([
      'Demain', 'Vendredi 25', 'Samedi 26', 'Dimanche 27', 'Lundi 28', 'Mardi 29',
    ])
    expect(b).toMatchObject({ published: 'Publié à 07:42', stale: null, signature: 'Nicolas' })
  })

  it('puts tomorrow first in the evening, and dates the note', () => {
    const b = readBulletin(FORECAST, at(TODAY, '20:00'))
    expect(b.hero.when).toBe('Demain, jeudi 24 décembre')
    expect(b.rows[0].name).toBe('Vendredi 25')
    expect(b.signature).toBe('Nicolas, ce matin')
  })

  it('stays on today in the evening when tomorrow is not filled in', () => {
    const b = readBulletin(withDay(1, { cond: '' }), at(TODAY, '20:00'))
    expect(b.hero.when).toMatch(/^Aujourd'hui/)
    expect(b.rows[0]).toMatchObject({ name: 'Demain', empty: true })
  })

  it("shows yesterday's forecast without its note", () => {
    const b = readBulletin(FORECAST, at('2026-12-24'))
    expect(b.hero).toMatchObject({ when: "Aujourd'hui, jeudi 24 décembre", cond: 'Couvert' })
    expect(b).toMatchObject({ published: 'Publié hier à 07:42', stale: "d'hier", advice: '' })
  })

  it('names the weekday of an older bulletin', () => {
    const b = readBulletin(FORECAST, at('2026-12-26'))
    expect(b).toMatchObject({ published: 'Publié mercredi à 07:42', stale: 'de mercredi' })
  })

  it('returns null once no day is valid', () => {
    expect(readBulletin(FORECAST, at('2026-12-29'))).not.toBeNull()
    expect(readBulletin(FORECAST, at('2026-12-30'))).toBeNull()
    expect(readBulletin(null, at(TODAY))).toBeNull()
  })

  it('keeps a day that is not filled in, without data', () => {
    expect(hero({ cond: '' })).toMatchObject({ empty: true, am: 'cloud', pm: 'cloud' })
  })
})

describe('readBulletin: what is said of a day', () => {
  it('describes both halves only when they differ', () => {
    expect(hero({}).split).toBe('Couvert le matin, averses')
    expect(hero({ am: 'sun', pm: 'storm' }).split).toBe('Ensoleillé le matin, orages')
    expect(hero({ am: 'rain' }).split).toBeNull()
  })

  it('hides a low risk of rain, and names what falls', () => {
    expect(hero({ pop: 19 }).pop).toBeNull()
    expect(hero({ pop: null }).pop).toBeNull()
    expect(hero({ pop: 20 }).pop.text).toBe('20 % de risque de pluie')
    expect(hero({ type: 'snow' }).pop).toMatchObject({ text: '70 % de risque de neige', snow: true })
    expect(hero({ type: 'sleet' }).pop.text).toBe('70 % de risque de pluie ou neige')
    expect(hero({ type: 'hail' }).pop.text).toBe('70 % de risque de grêle')
  })

  it('shows wind from 20 km/h, with or without a direction', () => {
    expect(hero({ wind: 19 }).wind).toBeNull()
    expect(hero({ wind: 25, windDir: 'O' }).wind).toEqual({ text: "Vent d'ouest, 25 km/h", angle: 90 })
    expect(hero({ wind: 35, windDir: '' }).wind).toEqual({ text: 'Vent à 35 km/h', angle: null })
  })

  it('flags an unreliable forecast, not an unknown reliability', () => {
    expect(hero({ reliability: 59 }).unsure).toBe(true)
    expect(hero({ reliability: 60 }).unsure).toBe(false)
    expect(hero({ reliability: null }).unsure).toBe(false)
  })

  it('adds notes to a row only when they matter', () => {
    const { rows } = readBulletin(FORECAST, at(TODAY))
    expect(rows[1].notes).toEqual([]) // 22 km/h : trop peu pour la liste
    expect(rows[4].notes).toEqual(['Vent 30 km/h', 'À confirmer'])
  })

  it('keeps numbers and units together in the note', () => {
    const { advice } = readBulletin({ ...FORECAST, advice: ' Rentrez avant 16 h, 20 % de risque. 3 hommes. ' }, at(TODAY))
    expect(advice).toBe('Rentrez avant 16\u00a0h, 20\u00a0% de risque. 3 hommes.')
  })
})

describe('temperature bars', () => {
  it('share one scale across the list', () => {
    const { rows } = readBulletin(FORECAST, at(TODAY)) // de −3° à 7°
    expect(rows[0].bar).toMatchObject({ left: '30%', width: '50%' })
    expect(rows[5].bar.left).toBe('0%')
  })

  it('do not divide by zero when every temperature is the same', () => {
    const flat = { ...FORECAST, days: FORECAST.days.map((d) => ({ ...d, min: 5, max: 5 })) }
    expect(readBulletin(flat, at(TODAY)).rows[0].bar).toMatchObject({ left: '0%', width: '0%' })
  })

  it('stay on the color scale beyond its ends', () => {
    expect(rowColor(-20)).toBe('rgb(47 111 208)')
    expect(rowColor(5)).toBe('rgb(62 155 196)')
    expect(rowColor(45)).toBe('rgb(217 72 43)')
  })
})

describe('activeVigilances', () => {
  const storm = { level: 'orange', pheno: 'orages', start: '16:00', end: '23:00' }
  const windowAt = (v, time, published = '07:42') =>
    activeVigilances([v], at(TODAY, time), published)[0]?.window

  it('announces, then counts down, then disappears', () => {
    expect(windowAt(storm, '12:00')).toBe('16:00 → 23:00')
    expect(windowAt(storm, '16:00')).toBe("jusqu'à 23:00")
    expect(windowAt(storm, '23:00')).toBeUndefined()
  })

  it('keeps a vigilance that runs past midnight', () => {
    expect(windowAt({ ...storm, start: '20:00', end: '06:00' }, '22:00')).toBe("jusqu'à 06:00")
    expect(windowAt({ ...storm, start: '', end: '06:00' }, '09:00')).toBe("jusqu'à 06:00")
  })

  it('handles missing hours', () => {
    expect(windowAt({ ...storm, end: '' }, '09:00')).toBe('à partir de 16:00')
    expect(windowAt({ ...storm, start: '', end: '' }, '09:00')).toBe('')
  })

  it('puts the most severe first', () => {
    const list = activeVigilances(
      [{ level: 'jaune', pheno: 'canicule' }, { level: 'rouge', pheno: 'vent' }], at(TODAY), '07:42',
    )
    expect(list.map((v) => `${v.levelLabel}, ${v.pheno}`)).toEqual(['Rouge, vent violent', 'Jaune, canicule'])
  })
})
