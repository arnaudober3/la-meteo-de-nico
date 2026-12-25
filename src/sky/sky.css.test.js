import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { TYPE_LABEL } from '../theme'

// jsdom n'évalue pas la cascade : on vérifie la palette en lisant le fichier.
const css = readFileSync(join(process.cwd(), 'src/sky/sky.css'), 'utf8')
const light = css.match(/\n\.sky-page,\n\.adm \{([\s\S]*?)\n\}/)[1]
const dark = css.match(/\.sky-page\[data-dark\] \{([\s\S]*?)\n\}/)[1]
const tokens = (body) => [...body.matchAll(/(--s-[\w-]+):/g)].map((m) => m[1]).sort()

describe('sky.css palette', () => {
  it('gives every weather type its own sky color, in light and dark', () => {
    for (const type of Object.keys(TYPE_LABEL)) {
      expect(light).toMatch(new RegExp(`--s-sky-${type}: #`))
      expect(dark).toMatch(new RegExp(`--s-sky-${type}: #`))
    }
  })

  it('overrides every light color in dark mode', () => {
    expect(tokens(dark)).toEqual(tokens(light))
  })

  it('keeps the dark palette off the printed page', () => {
    const before = css.slice(0, css.indexOf('.sky-page[data-dark]'))
    expect(before.trimEnd().endsWith('@media screen {')).toBe(true)
  })
})
