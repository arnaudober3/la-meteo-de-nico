import { describe, it, expect, afterEach, vi } from 'vitest'
import { render } from '@testing-library/react'
import Reveal from './Reveal'

// matchMedia stub whose (prefers-reduced-motion: reduce) result is `reduced`.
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

describe('Reveal', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('starts already visible (reveal in) under prefers-reduced-motion', () => {
    stubMatchMedia(true)
    const { container } = render(<Reveal>contenu</Reveal>)
    // No observer is created; content must never be left hidden.
    expect(container.firstChild).toHaveClass('reveal', 'in')
  })

  it('reveals immediately when IntersectionObserver is unavailable', () => {
    stubMatchMedia(false)
    vi.stubGlobal('IntersectionObserver', undefined)
    const { container } = render(<Reveal>contenu</Reveal>)
    // Fallback path: no IO means reveal on mount rather than stuck at opacity:0.
    expect(container.firstChild).toHaveClass('reveal', 'in')
  })

  it('renders the requested tag and stagger delay class', () => {
    stubMatchMedia(true)
    const { container } = render(
      <Reveal as="section" delay={3}>x</Reveal>,
    )
    const el = container.firstChild
    expect(el.tagName).toBe('SECTION')
    expect(el).toHaveClass('reveal', 'd3')
  })
})