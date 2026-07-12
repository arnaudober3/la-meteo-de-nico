import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// The stylesheet is the source of truth for the theme palette; assert its
// structure by reading the file (jsdom does not evaluate the cascade).
// Resolve from the repo root: under jsdom `import.meta.url` is an http:// URL,
// so `fileURLToPath` rejects it — read via the filesystem path instead.
const css = readFileSync(join(process.cwd(), 'src/index.css'), 'utf8')

describe('index.css theme tokens', () => {
  it('defines a :root block with the light palette', () => {
    expect(css).toMatch(/:root\s*\{[^}]*--c-paper:\s*#f4efe4/)
    expect(css).toMatch(/--c-ink:\s*#1f1a13/)
  })

  it('defines a :root[data-theme="dark"] block overriding --c-ink and --c-paper', () => {
    const darkBlock = css.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)
    expect(darkBlock).not.toBeNull()
    const body = darkBlock[1]
    expect(body).toMatch(/--c-paper:\s*#14110b/)
    expect(body).toMatch(/--c-ink:\s*#ece5d6/)
  })

  it('defines all 11 weather tints in both light and dark modes', () => {
    const types = [
      'sun', 'partly', 'cloud', 'rain', 'downpour', 'storm',
      'drizzle', 'snow', 'sleet', 'fog', 'hail',
    ]
    const darkBlock = css.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)[1]
    for (const type of types) {
      // Present at least once overall (light) and inside the dark block.
      expect(css).toMatch(new RegExp(`--c-tint-${type}:`))
      expect(darkBlock).toMatch(new RegExp(`--c-tint-${type}:`))
    }
  })

  it('drives the body background and color from --c-* variables', () => {
    const bodyBlock = css.match(/\nbody\s*\{([\s\S]*?)\}/)[1]
    expect(bodyBlock).toMatch(/background:\s*var\(--c-paper\)/)
    expect(bodyBlock).toMatch(/color:\s*var\(--c-ink\)/)
    // No stray hard-coded page hex left in the body rule.
    expect(bodyBlock).not.toMatch(/#f4efe4|#ebe5d6|#1f1a13/)
  })

  it('themes the hero ambient glow + card highlight (dark overrides light)', () => {
    // The Hero paints its ambient glow and inset highlight from these tokens;
    // both must have a dark override or the card shows a bright cream blob and
    // a bright top edge in dark mode.
    expect(css).toMatch(/--c-hero-glow:/)
    expect(css).toMatch(/--c-card-hi:/)
    const darkBlock = css.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)[1]
    expect(darkBlock).toMatch(/--c-hero-glow:/)
    expect(darkBlock).toMatch(/--c-card-hi:/)
  })

  it('themes the vigilance palette (dark overrides the light washes)', () => {
    const levels = ['jaune', 'orange', 'rouge']
    const props = ['dot', 'ink', 'wash', 'edge']
    const darkBlock = css.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)[1]
    for (const level of levels) {
      for (const prop of props) {
        expect(css).toMatch(new RegExp(`--c-vig-${level}-${prop}:`))
        expect(darkBlock).toMatch(new RegExp(`--c-vig-${level}-${prop}:`))
      }
    }
  })

  it('keeps print output on light paper regardless of theme', () => {
    const printBlock = css.match(/@media print\s*\{([\s\S]*?)html, body\s*\{([\s\S]*?)\}/)
    expect(printBlock).not.toBeNull()
    expect(printBlock[2]).toMatch(/background:\s*#f4efe4/)
  })

  it('neutralizes dark theme tokens under @media print', () => {
    // The print block must redeclare the theme tokens back to light so
    // component surfaces reading var(--c-card)/var(--c-tint-*) inline do
    // not print dark on paper. Target the dark selector explicitly.
    const printMatch = css.match(/@media print\s*\{([\s\S]*?)\n\}/)
    expect(printMatch).not.toBeNull()
    const printBody = printMatch[1]
    expect(printBody).toMatch(/:root\[data-theme="dark"\]/)
    // Tokens redeclared to their light values, not the dark ones.
    expect(printBody).toMatch(/--c-card:\s*#fbf8f0/)
    expect(printBody).toMatch(/--c-paper:\s*#f4efe4/)
    expect(printBody).toMatch(/--c-tint-sun:\s*#fdf0c7/)
    expect(printBody).not.toMatch(/--c-card:\s*#201b12/)
  })
})
