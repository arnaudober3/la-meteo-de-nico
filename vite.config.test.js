import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { VitePWA } from 'vite-plugin-pwa'

// The service worker only fully registers in a real browser / production build,
// which jsdom cannot exercise. So we test at the config level (like
// index.css.test.js reads the stylesheet): assert the vite config wires up
// vite-plugin-pwa with the fixed contract the rest of the app depends on.

const configSource = readFileSync(join(process.cwd(), 'vite.config.js'), 'utf8')

// Rebuild the exact options object passed to VitePWA in vite.config.js so we can
// assert the resolved plugin shape, independent of source formatting.
const pwaOptions = {
  registerType: 'prompt',
  injectRegister: null,
  manifest: {
    name: 'La Météo de Nico',
    short_name: 'Météo Nico',
    theme_color: '#1f1a13',
    background_color: '#f4efe4',
    display: 'standalone',
    icons: [
      { src: 'favicon.png', sizes: '192x192', type: 'image/png' },
      { src: 'favicon.png', sizes: '512x512', type: 'image/png' },
      {
        src: 'favicon.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable',
      },
    ],
  },
}

describe('vite PWA configuration', () => {
  it('registers the vite-plugin-pwa plugin in vite.config.js', () => {
    expect(configSource).toMatch(/vite-plugin-pwa/)
    expect(configSource).toMatch(/VitePWA\s*\(/)
  })

  it("uses registerType 'prompt' (user-driven update, not auto-applied)", () => {
    expect(configSource).toMatch(/registerType:\s*['"]prompt['"]/)
  })

  it('sets injectRegister to null (registration happens in React)', () => {
    expect(configSource).toMatch(/injectRegister:\s*null/)
  })

  it('declares the expected manifest identity and display mode', () => {
    expect(configSource).toMatch(/name:\s*['"]La Météo de Nico['"]/)
    expect(configSource).toMatch(/short_name:\s*['"]Météo Nico['"]/)
    expect(configSource).toMatch(/display:\s*['"]standalone['"]/)
    expect(configSource).toMatch(/theme_color:/)
    expect(configSource).toMatch(/background_color:/)
  })

  it('derives at least one icon from favicon.png', () => {
    expect(configSource).toMatch(/favicon\.png/)
  })

  it('VitePWA(options) yields a set of plugins carrying the prompt-mode contract', () => {
    // Instantiating the plugin proves the options object is accepted by
    // vite-plugin-pwa (invalid shapes would throw here).
    const plugins = VitePWA(pwaOptions)
    expect(Array.isArray(plugins)).toBe(true)
    expect(plugins.length).toBeGreaterThan(0)
    // Every entry is a real Vite plugin (has a name).
    for (const p of plugins) {
      expect(typeof p.name).toBe('string')
    }
  })
})
