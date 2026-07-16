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

  // ── Dark-mode vigilance differentiability (DEV-50) ────────────────
  // Parse `oklch(L C H)` for a `--c-vig-<level>-<prop>` token from a CSS
  // block body. Returns { L, C, H } as numbers.
  const parseOklch = (body, token) => {
    const m = body.match(
      new RegExp(`--c-vig-${token}:\\s*oklch\\(\\s*([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)\\s*\\)`),
    )
    expect(m, `token --c-vig-${token} not found as oklch(L C H)`).not.toBeNull()
    return { L: parseFloat(m[1]), C: parseFloat(m[2]), H: parseFloat(m[3]) }
  }
  const darkBody = () => css.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)[1]
  const lightBody = () => css.match(/:root\s*\{([\s\S]*?)\}/)[1]

  it('dark vigilance washes form a distinct lightness ladder', () => {
    const body = darkBody()
    const jaune = parseOklch(body, 'jaune-wash')
    const orange = parseOklch(body, 'orange-wash')
    const rouge = parseOklch(body, 'rouge-wash')
    expect(Math.abs(jaune.L - orange.L)).toBeGreaterThanOrEqual(0.03)
    expect(Math.abs(orange.L - rouge.L)).toBeGreaterThanOrEqual(0.03)
    expect(Math.abs(jaune.L - rouge.L)).toBeGreaterThanOrEqual(0.03)
  })

  it('dark vigilance washes carry visible chroma', () => {
    const body = darkBody()
    for (const level of ['jaune', 'orange', 'rouge']) {
      expect(parseOklch(body, `${level}-wash`).C).toBeGreaterThanOrEqual(0.07)
    }
  })

  it('dark vigilance washes keep their hue family', () => {
    const dark = darkBody()
    const light = lightBody()
    for (const level of ['jaune', 'orange', 'rouge']) {
      const darkH = parseOklch(dark, `${level}-wash`).H
      const lightH = parseOklch(light, `${level}-wash`).H
      expect(Math.abs(darkH - lightH)).toBeLessThanOrEqual(12)
    }
  })

  it('dark vigilance ink stays legible', () => {
    const body = darkBody()
    for (const level of ['jaune', 'orange', 'rouge']) {
      expect(parseOklch(body, `${level}-ink`).L).toBeGreaterThanOrEqual(0.75)
    }
  })

  it('light-mode vigilance tokens are unchanged', () => {
    // The :root light values and the @media print redeclaration must both
    // stay byte-for-byte identical — the fix is dark-only.
    const light = lightBody()
    const lightExpected = [
      /--c-vig-jaune-dot:\s{3}oklch\(0\.80 0\.10 84\)/,
      /--c-vig-jaune-ink:\s{3}oklch\(0\.47 0\.075 72\)/,
      /--c-vig-jaune-wash:\s{2}oklch\(0\.935 0\.045 88\)/,
      /--c-vig-jaune-edge:\s{2}oklch\(0\.83 0\.085 84\)/,
      /--c-vig-orange-dot:\s{2}oklch\(0\.69 0\.125 52\)/,
      /--c-vig-orange-ink:\s{2}oklch\(0\.45 0\.105 46\)/,
      /--c-vig-orange-wash:\s+oklch\(0\.915 0\.06 62\)/,
      /--c-vig-orange-edge:\s+oklch\(0\.74 0\.11 52\)/,
      /--c-vig-rouge-dot:\s{3}oklch\(0\.56 0\.145 30\)/,
      /--c-vig-rouge-ink:\s{3}oklch\(0\.43 0\.13 30\)/,
      /--c-vig-rouge-wash:\s{2}oklch\(0\.895 0\.065 38\)/,
      /--c-vig-rouge-edge:\s{2}oklch\(0\.63 0\.14 30\)/,
    ]
    for (const re of lightExpected) expect(light).toMatch(re)

    const printBody = css.match(/@media print\s*\{([\s\S]*?)\n\}/)[1]
    for (const re of lightExpected) expect(printBody).toMatch(re)
  })

  it('shrinks the hero weather icon under the 720px mobile breakpoint', () => {
    // Isolate the @media (max-width: 720px) block; the desktop rules must not
    // be affected, so assert the mobile sizes live inside this breakpoint only.
    const mobileBlock = css.match(/@media \(max-width: 720px\)\s*\{([\s\S]*?)\n\}/)
    expect(mobileBlock).not.toBeNull()
    const body = mobileBlock[1]
    // The visible glyph is a `<svg>` direct child of `.smn-hero-icon` (rendered
    // inline at 86px by Hero.jsx). Shrinking only the pastille halo cannot
    // constrain it, so the mobile rule sizes `.smn-hero-icon > svg` directly.
    const svgRule = body.match(/\.smn-hero-icon\s*>\s*svg\s*\{([^}]*)\}/)[1]
    // Glyph shrinks from the inline 86px down to 56px (width and height), leaving
    // ~4px of breathing room inside the 64px pastille instead of touching its edge.
    expect(svgRule).toMatch(/width:\s*56px/)
    expect(svgRule).toMatch(/height:\s*56px/)
    // The pastille halo stays at 64px, tightening the grid `auto` column.
    const iconRule = body.match(/\.smn-hero-icon\s*\{([^}]*)\}/)[1]
    expect(iconRule).toMatch(/width:\s*64px/)
    expect(iconRule).toMatch(/height:\s*64px/)
    // The text/emoji fallback (`> span`) shrinks proportionally to 48px.
    const spanRule = body.match(/\.smn-hero-icon\s*>\s*span\s*\{([^}]*)\}/)[1]
    expect(spanRule).toMatch(/font-size:\s*48px/)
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
