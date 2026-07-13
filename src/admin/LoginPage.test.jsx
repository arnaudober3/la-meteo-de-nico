import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LoginPage from './LoginPage'
import { ThemeProvider } from '../theme/ThemeProvider'

// Reveal's visibility guarantees (reduced-motion / no-IntersectionObserver)
// are covered once in src/components/Reveal.test.jsx — not repeated per page.
function renderPage() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/admin/login']}>
        <LoginPage />
      </MemoryRouter>
    </ThemeProvider>,
  )
}

describe('LoginPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the key copy and controls', () => {
    renderPage()
    expect(screen.getByText('Administration')).toBeInTheDocument()
    // "Météo Nicolas" is split across a text node and an italic span.
    expect(screen.getByRole('heading', { name: /Météo\s+Nicolas/ }))
      .toBeInTheDocument()
    expect(screen.getByLabelText('Identifiant')).toBeInTheDocument()
    expect(screen.getByLabelText('Mot de passe')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Se connecter' }),
    ).toBeInTheDocument()
  })

  it('renders a theme toggle button so the login surface can switch themes', () => {
    renderPage()
    expect(screen.getByRole('button', { name: /Thème/ })).toBeInTheDocument()
  })

  it('disables the submit button when username/password are empty', () => {
    renderPage()
    expect(screen.getByRole('button', { name: 'Se connecter' })).toBeDisabled()
  })

  it('reveals the error banner on its first appearance', async () => {
    // The banner is routed through Reveal so it fades in the first time an
    // error is shown, matching the rest of the page's entrance motion.
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: 'Identifiants invalides' }),
      }),
    )
    renderPage()
    fireEvent.change(screen.getByLabelText('Identifiant'), { target: { value: 'a' } })
    fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'b' } })
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }))

    const banner = await screen.findByRole('alert')
    expect(banner).toHaveClass('reveal')
  })

  it('keeps the same banner across consecutive failed logins (no disappear, no re-reveal)', async () => {
    // The error is never cleared on submit, so a second failed login must not
    // tear the banner down and rebuild it — that would replay the entrance
    // animation. Same DOM node across both failures proves it stayed mounted.
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: false, json: async () => ({ error: 'Identifiants invalides' }) })
    vi.stubGlobal('fetch', fetchMock)

    renderPage()
    fireEvent.change(screen.getByLabelText('Identifiant'), { target: { value: 'a' } })
    fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'b' } })
    const submit = screen.getByRole('button', { name: 'Se connecter' })

    fireEvent.click(submit)
    const firstError = await screen.findByRole('alert')

    fireEvent.click(submit)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))

    // Still present (never disappeared) and the very same element (never remounted).
    expect(screen.getByRole('alert')).toBe(firstError)
  })
})