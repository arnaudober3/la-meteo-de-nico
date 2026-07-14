import { describe, it, expect } from 'vitest'
import { VIG_PALETTE, vig, sortVigilances, EMPTY_VIG, LEVEL_META } from './vigilance'

// The vigilance banner (Hero) must theme with the page: in dark mode its
// wash/ink/edge/dot have to flip like every other surface. That only works
// if the palette reads CSS variables instead of hard-coded oklch pastels
// (which stay bright in dark mode). Assert the palette is var()-driven.
describe('vigilance palette', () => {
  const levels = ['jaune', 'orange', 'rouge']
  const props = ['dot', 'ink', 'wash', 'edge']

  it('maps every level/prop to a var(--c-vig-*) reference (no hard-coded color)', () => {
    for (const level of levels) {
      for (const prop of props) {
        const value = VIG_PALETTE[level][prop]
        expect(value).toBe(`var(--c-vig-${level}-${prop})`)
        // No raw color literal survives (oklch/hex/rgb would not re-theme).
        expect(value).not.toMatch(/oklch|#|rgb/)
      }
    }
  })

  it('keeps vig() returning the palette entry (unchanged shape)', () => {
    expect(vig('jaune')).toEqual(VIG_PALETTE.jaune)
    expect(vig('none')).toBeNull()
  })
})

describe('sortVigilances', () => {
  it('sorts [jaune, rouge, orange] into [rouge, orange, jaune] (severity desc)', () => {
    const input = [
      { level: 'jaune', pheno: 'orages', start: '', end: '' },
      { level: 'rouge', pheno: 'vent', start: '', end: '' },
      { level: 'orange', pheno: 'pluie', start: '', end: '' },
    ]
    expect(sortVigilances(input).map((v) => v.level)).toEqual(['rouge', 'orange', 'jaune'])
  })

  it('is stable for two equal-level entries (insertion order preserved)', () => {
    const first = { level: 'orange', pheno: 'vent', start: '08:00', end: '' }
    const second = { level: 'orange', pheno: 'pluie', start: '14:00', end: '' }
    const out = sortVigilances([first, second])
    expect(out[0]).toBe(first)
    expect(out[1]).toBe(second)
  })

  it('returns [] for [] and does not mutate the input', () => {
    const input = []
    expect(sortVigilances(input)).toEqual([])

    const list = [
      { level: 'jaune', pheno: 'orages', start: '', end: '' },
      { level: 'rouge', pheno: 'vent', start: '', end: '' },
    ]
    const snapshot = list.map((v) => v.level)
    const out = sortVigilances(list)
    expect(out).not.toBe(list) // new array
    expect(list.map((v) => v.level)).toEqual(snapshot) // input untouched
  })
})

describe('EMPTY_VIG', () => {
  it('has the expected shape with a valid non-none level', () => {
    expect(EMPTY_VIG).toEqual({ level: 'jaune', pheno: 'orages', start: '', end: '' })
    expect(EMPTY_VIG.level).not.toBe('none')
    expect(LEVEL_META[EMPTY_VIG.level]).toBeTruthy()
  })
})
