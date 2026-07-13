import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// The --adm-* tokens must live in the stylesheet (not inline via themeStyle),
// with a dark override under :root[data-theme="dark"], otherwise dark mode
// would be shadowed by inline props on the admin root div.
// Resolve from the repo root: under jsdom `import.meta.url` is an http:// URL,
// so `fileURLToPath` rejects it — read via the filesystem path instead
// (same approach as src/index.css.test.js).
const css = readFileSync(join(process.cwd(), 'src/admin/styles.css'), 'utf8')

describe('admin styles.css tokens', () => {
  it('defines the --adm-* tokens on :root with the light values', () => {
    expect(css).toMatch(/:root\s*\{[^}]*--adm-bg:\s*#f4efe4/)
    expect(css).toMatch(/:root\s*\{[^}]*--adm-ink:\s*#1f1a13/)
    // The new cool token exists in light too.
    expect(css).toMatch(/--adm-cool:\s*#4b6d9c/)
  })

  it('defines a :root[data-theme="dark"] block overriding --adm-bg and --adm-ink', () => {
    const dark = /:root\[data-theme="dark"\]\s*\{([^}]*)\}/.exec(css)
    expect(dark).not.toBeNull()
    expect(dark[1]).toMatch(/--adm-bg:\s*#14110b/)
    expect(dark[1]).toMatch(/--adm-ink:\s*#ece5d6/)
    expect(dark[1]).toMatch(/--adm-cool:\s*#89a6cd/)
  })
})
