import { describe, it, expect, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import { ThemeProvider } from '../theme/ThemeProvider'
import WeatherIcon from './WeatherIcon'

// The admin weather glyphs mirror the public ones: multi-color inline SVG whose
// outline strokes were hard-coded dark hues for a light card. In dark mode they
// must select a brighter palette so the glyph reads on the dark admin card,
// while staying pixel-identical in light mode.

function renderIcon(type, mode) {
  window.localStorage.setItem('theme', mode)
  return render(
    <ThemeProvider>
      <WeatherIcon type={type} />
    </ThemeProvider>,
  )
}

// Average channel brightness of a #rrggbb color (0–255).
function brightness(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex || '')
  if (!m) return NaN
  const n = parseInt(m[1], 16)
  return (((n >> 16) & 255) + ((n >> 8) & 255) + (n & 255)) / 3
}

describe('admin WeatherIcon theming', () => {
  beforeEach(() => {
    window.localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  it('renders nothing for an unknown type', () => {
    const { container } = renderIcon('nope', 'light')
    expect(container.querySelector('svg')).toBeNull()
  })

  it('keeps the light-mode sun ray stroke identical to the original palette', () => {
    const { container } = renderIcon('sun', 'light')
    expect(container.querySelector('svg > g').getAttribute('stroke')).toBe('#5a3f10')
  })

  it('selects a brighter DARK sun stroke under a dark ThemeProvider vs light', () => {
    const light = renderIcon('sun', 'light').container
      .querySelector('svg > g').getAttribute('stroke')
    const dark = renderIcon('sun', 'dark').container
      .querySelector('svg > g').getAttribute('stroke')
    expect(dark).not.toBe(light)
    expect(brightness(dark)).toBeGreaterThan(brightness(light))
  })
})
