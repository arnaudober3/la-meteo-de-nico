import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// The no-flash script lives in index.html (which cannot host a co-located
// test), so we assert its presence by reading the file from the repo root.
const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')

describe('index.html no-flash theme script', () => {
  it('has an inline head <script> that reads localStorage theme', () => {
    const headEnd = html.indexOf('</head>')
    const head = html.slice(0, headEnd)
    expect(head).toMatch(/<script>[\s\S]*localStorage[\s\S]*['"]theme['"]/)
  })

  it('sets documentElement.dataset.theme and resolves via matchMedia', () => {
    expect(html).toMatch(/document\.documentElement\.dataset\.theme/)
    expect(html).toMatch(/prefers-color-scheme:\s*dark/)
  })

  it('wraps the logic in try/catch so storage errors cannot break load', () => {
    expect(html).toMatch(/try\s*\{[\s\S]*\}\s*catch/)
  })
})
