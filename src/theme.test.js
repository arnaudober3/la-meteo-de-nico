import { describe, it, expect } from 'vitest'
import { HF, WEATHER_TINT, tempColor } from './theme'

describe('theme tokens', () => {
  it('maps every HF key to a var(--c-*) reference (no hard-coded hex)', () => {
    const expected = {
      paper: 'var(--c-paper)',
      paperDeep: 'var(--c-paper-deep)',
      card: 'var(--c-card)',
      ink: 'var(--c-ink)',
      inkSoft: 'var(--c-ink-soft)',
      inkFaint: 'var(--c-ink-faint)',
      hairline: 'var(--c-hairline)',
      warm: 'var(--c-warm)',
      cool: 'var(--c-cool)',
    }
    // Exported shape (keys) is unchanged so no consumer breaks.
    expect(Object.keys(HF).sort()).toEqual(Object.keys(expected).sort())
    expect(HF).toEqual(expected)
    // Specifically: HF.ink resolves to a var(--c-ink) reference.
    expect(HF.ink).toBe('var(--c-ink)')
    // No entry still carries a raw color.
    for (const value of Object.values(HF)) {
      expect(value).toMatch(/^var\(--c-/)
      expect(value).not.toMatch(/#|rgb/)
    }
  })

  it('maps every WEATHER_TINT type to a var(--c-tint-<type>) reference', () => {
    const types = [
      'sun', 'partly', 'cloud', 'rain', 'downpour', 'storm',
      'drizzle', 'snow', 'sleet', 'fog', 'hail',
    ]
    expect(Object.keys(WEATHER_TINT).sort()).toEqual([...types].sort())
    for (const type of types) {
      expect(WEATHER_TINT[type]).toBe(`var(--c-tint-${type})`)
    }
  })

  it('tempColor(20) still returns an rgb() string (unchanged behavior)', () => {
    expect(tempColor(20)).toMatch(/^rgb\(\d+,\d+,\d+\)$/)
    // Spot-check the computed value is stable for a known input.
    expect(tempColor(20)).toBe('rgb(207,120,86)')
  })
})
