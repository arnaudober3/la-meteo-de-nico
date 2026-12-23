import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import Hero from './Hero'

const DAY = {
  cond: 'Averses', type: 'rain', min: 6, max: 12,
  am: 'cloud', pm: 'rain', wind: 18, windDir: 'NO', pop: 70, reliability: 92,
}

// Force prefers-reduced-motion so Reveal renders synchronously (see Reveal.test.jsx).
describe('Hero sunrise / sunset', () => {
  let original
  beforeEach(() => {
    original = window.matchMedia
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
  })
  afterEach(() => { window.matchMedia = original })

  it('shows sunrise in the morning cell and sunset in the afternoon cell', () => {
    render(<Hero day={DAY} startDate="2026-05-15" />)
    const am = screen.getByText('Matin').closest('.smn-hero-split-cell')
    const pm = screen.getByText('Après-midi').closest('.smn-hero-split-cell')
    expect(am).toHaveTextContent(/Lever05:53/)
    expect(pm).toHaveTextContent(/Coucher21:02/)
  })

  it('omits them when the date is missing', () => {
    render(<Hero day={DAY} startDate={null} />)
    expect(screen.queryByText('Lever')).toBeNull()
    expect(screen.queryByText('Coucher')).toBeNull()
  })
})
