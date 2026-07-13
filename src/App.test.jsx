import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'
import { ThemeProvider } from './theme/ThemeProvider'

// Reveal reads matchMedia; force prefers-reduced-motion so it renders
// synchronously without an IntersectionObserver (see Reveal.test.jsx).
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

describe('App public header', () => {
  beforeEach(() => {
    window.localStorage.clear()
    stubMatchMedia(true)
    // No stored token → checkAuth resolves false without a network call.
    // /api/forecast returns 404 (empty) so the header renders immediately.
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ status: 404, ok: false }))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('renders a theme toggle button in the header', async () => {
    render(
      <ThemeProvider>
        <App />
      </ThemeProvider>,
    )

    const toggle = await screen.findByRole('button', { name: /Thème/ })
    expect(toggle).toBeInTheDocument()
    // It sits in the header, next to the meta/date block.
    const header = toggle.closest('header')
    expect(header).not.toBeNull()
    expect(header.querySelector('.smn-header-meta')).not.toBeNull()
  })
})
