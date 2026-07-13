import { describe, it, expect } from 'vitest'
import { T, themeStyle, TYPES, TYPE_LABEL } from './theme'

describe('admin theme T', () => {
  it('exposes every color key as a var(--adm-*) reference', () => {
    expect(T.bg).toBe('var(--adm-bg)')
    expect(T.bgDeep).toBe('var(--adm-bg-deep)')
    expect(T.card).toBe('var(--adm-card)')
    expect(T.cardAlt).toBe('var(--adm-card-alt)')
    expect(T.ink).toBe('var(--adm-ink)')
    expect(T.inkSoft).toBe('var(--adm-ink-soft)')
    expect(T.inkFaint).toBe('var(--adm-ink-faint)')
    expect(T.line).toBe('var(--adm-line)')
    expect(T.lineStrong).toBe('var(--adm-line-strong)')
    expect(T.accent).toBe('var(--adm-accent)')
    expect(T.cool).toBe('var(--adm-cool)')
    expect(T.inputBg).toBe('var(--adm-input-bg)')
  })

  it('keeps font keys as literal font-family strings', () => {
    expect(T.serif).toContain('Newsreader')
    expect(T.mono).toContain('IBM Plex Mono')
    expect(T.sans).toContain('system-ui')
    // No color key here — fonts are theme-independent.
    expect(T.sans.startsWith('var(')).toBe(false)
  })

  it('retains its original shape (TYPES / TYPE_LABEL still exported)', () => {
    expect(TYPES).toContain('sun')
    expect(TYPE_LABEL.sun).toBe('Ensoleillé')
  })
})

describe('admin themeStyle', () => {
  it('no longer sets any --adm-* variable inline (moved to CSS)', () => {
    const admVars = Object.keys(themeStyle).filter((k) => k.startsWith('--adm-'))
    expect(admVars).toEqual([])
  })

  it('still paints background and color from the tokens plus the base font', () => {
    expect(themeStyle.background).toBe('var(--adm-bg)')
    expect(themeStyle.color).toBe('var(--adm-ink)')
    expect(themeStyle.fontFamily).toBe(T.sans)
  })
})
