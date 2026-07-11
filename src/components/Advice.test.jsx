import { describe, it, expect, afterEach, vi } from 'vitest'
import { render } from '@testing-library/react'
import Advice from './Advice'

// Advice wraps its content in Reveal, which reads matchMedia and may create an
// IntersectionObserver. Stub matchMedia to prefers-reduced-motion so Reveal
// renders synchronously and no observer is created (see Reveal.test.jsx).
function stubMatchMedia(reduced) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: reduced && query === '(prefers-reduced-motion: reduce)',
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

describe('Advice', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the avatar with the letter « N »', () => {
    stubMatchMedia(true)
    const { getByText } = render(<Advice text="Bonjour" />)
    expect(getByText('N')).toBeTruthy()
  })

  it('applies an explicit lineHeight compensation on the avatar', () => {
    stubMatchMedia(true)
    const { getByText } = render(<Advice text="Bonjour" />)
    const avatar = getByText('N')
    // Regression guard: the avatar must carry a defined lineHeight rather than relying on
    // placeItems alone, otherwise the italic « N » drifts off-center.
    const hasLineHeight =
      avatar.style.lineHeight !== '' && avatar.style.lineHeight !== 'normal'
    expect(hasLineHeight).toBe(true)
  })
})
