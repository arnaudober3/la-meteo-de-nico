import { describe, it, expect, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import { ThemeProvider } from '../theme/ThemeProvider'
import WeatherIcon from './WeatherIcon'

// The weather glyphs are inline SVG whose outline strokes were hard-coded dark
// hues meant for a light card, so in dark mode the sun/partly rays, cloud rims
// and bolt/hail outlines rendered dark-on-dark and disappeared. These tests
// pin the fix: the same icon must paint different, lighter outline strokes once
// the resolved theme is dark, and must stay pixel-identical in light mode.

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

// A stroke is "light" (readable directly on the dark card) when it is bright.
function isLight(hex) {
  return brightness(hex) > 140
}

// The dark card is #201b12 (brightness ≈ 28). A stroke drawn on it is
// "readable" once it stands clearly above the card, without needing to be
// near-white.
function readableOnDarkCard(hex) {
  return brightness(hex) > 80
}

describe('WeatherIcon theming', () => {
  beforeEach(() => {
    window.localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  it('renders nothing for an unknown type', () => {
    const { container } = renderIcon('nope', 'light')
    expect(container.querySelector('svg')).toBeNull()
  })

  it('keeps the light-mode sun ray stroke identical to the original palette', () => {
    // The disc + 8 rays share one <g stroke={line}>; read the group stroke.
    const { container } = renderIcon('sun', 'light')
    expect(container.querySelector('svg > g').getAttribute('stroke')).toBe('#5a3f10')
  })

  it('lifts the sun ray stroke off the dark card without going near-white', () => {
    const light = renderIcon('sun', 'light').container
      .querySelector('svg > g').getAttribute('stroke')
    const dark = renderIcon('sun', 'dark').container
      .querySelector('svg > g').getAttribute('stroke')

    // The rays must actually change with the theme...
    expect(dark).not.toBe(light)
    // ...and read on the dark card, but the earlier near-white cream looked
    // washed-out/"drafty", so the dark stroke is a richer, darker gold that
    // still clears the card rather than a pale one.
    expect(readableOnDarkCard(dark)).toBe(true)
    expect(isLight(dark)).toBe(false)
    expect(readableOnDarkCard(light)).toBe(false)
  })

  it('makes the dark-mode sun stroke a defined rim against its disc fill so it does not look drafty', () => {
    // The rays and the disc share the same golden hue; a near-white stroke sat
    // so close to the bright disc fill that the rim washed out and the sun read
    // as a faint blob ("drafty"). The corrected stroke is darker than the disc
    // fill so the rim and rays register as crisp lines.
    const { container } = renderIcon('sun', 'dark')
    const g = container.querySelector('svg > g')
    const stroke = g.getAttribute('stroke')
    const fill = g.querySelector('circle').getAttribute('fill')
    expect(brightness(fill) - brightness(stroke)).toBeGreaterThan(50)
  })

  it('lifts the cloud outline stroke in dark mode', () => {
    // The cloud rim is drawn on the light cloud fill, so it stays a mid grey
    // rather than going bright — but it must be lifted from its light-mode hue.
    const lightPath = renderIcon('cloud', 'light').container.querySelector('path')
    const darkPath = renderIcon('cloud', 'dark').container.querySelector('path')
    const lightStroke = lightPath.getAttribute('stroke')
    const darkStroke = darkPath.getAttribute('stroke')
    expect(darkStroke).not.toBe(lightStroke)
    expect(brightness(darkStroke)).toBeGreaterThan(brightness(lightStroke))
  })

  it('lifts the hail stone outline to a readable light rim in dark mode', () => {
    // hail is one of the few glyphs whose own `line` is actually painted (the
    // circle rim). In light mode it was a near-black rim for a light card; on
    // the dark card that rim vanished, so dark mode must lift it to a light hue.
    const lightRim = renderIcon('hail', 'light').container
      .querySelector('circle').getAttribute('stroke')
    const darkRim = renderIcon('hail', 'dark').container
      .querySelector('circle').getAttribute('stroke')
    expect(darkRim).not.toBe(lightRim)
    expect(isLight(darkRim)).toBe(true)
    expect(isLight(lightRim)).toBe(false)
  })

  // NOTE (manual verification needed): these tests only prove that dark mode
  // selects a *different, brighter* paint than light mode — they cannot judge
  // colour *quality* (hue identity, muddiness, contrast against #201b12). The
  // exact DARK values must still be eyeballed on the rendered dark card.
})
