import { describe, it, expect } from 'vitest'
import { VIG_PALETTE, vig } from './vigilance'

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
