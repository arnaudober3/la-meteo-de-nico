import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import NotFoundPage from './NotFoundPage'
import { ThemeProvider } from './theme/ThemeProvider'

// Reveal reads matchMedia; force prefers-reduced-motion so it renders
// synchronously without an IntersectionObserver (see App.test.jsx).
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

// NotFoundPage uses useNavigate (router) and ThemeToggle (theme context).
function renderPage() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/does-not-exist']}>
        <NotFoundPage />
      </MemoryRouter>
    </ThemeProvider>,
  )
}

describe('NotFoundPage', () => {
  beforeEach(() => {
    window.localStorage.clear()
    stubMatchMedia(true)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders a theme toggle button in its header', () => {
    renderPage()
    const toggle = screen.getByRole('button', { name: /Thème/ })
    expect(toggle).toBeInTheDocument()
    // The toggle lives in the page header, opposite the title.
    expect(toggle.closest('header')).not.toBeNull()
  })

  it('still renders the 404 heading and the back button', () => {
    renderPage()
    expect(screen.getByText('Erreur · 404')).toBeInTheDocument()
    // "Page introuvable" is split across a text node and an italic span.
    expect(screen.getByRole('heading', { name: /Page\s+introuvable/ }))
      .toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Retour aux prévisions' }),
    ).toBeInTheDocument()
  })
})
