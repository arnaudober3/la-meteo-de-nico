import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LoginPage from './LoginPage'

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/admin/login']}>
      <LoginPage />
    </MemoryRouter>,
  )
}

describe('LoginPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the key copy and controls', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'La Météo de Nico' })).toBeInTheDocument()
    expect(screen.getByLabelText('Identifiant')).toBeInTheDocument()
    expect(screen.getByLabelText('Mot de passe')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Se connecter' }),
    ).toBeInTheDocument()
  })

  it('disables the submit button when username/password are empty', () => {
    renderPage()
    expect(screen.getByRole('button', { name: 'Se connecter' })).toBeDisabled()
  })

  it.each([
    [401, 'Identifiant ou mot de passe incorrect.'],
    [500, 'Connexion impossible. Réessayez plus tard.'],
  ])('explains a %i', async (status, message) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status }))
    renderPage()
    fireEvent.change(screen.getByLabelText('Identifiant'), { target: { value: 'a' } })
    fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'b' } })
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(message)
  })

  it('keeps the same banner across consecutive failed logins', async () => {
    // The error is never cleared on submit, so a second failed login must not
    // make the form jump. Same DOM node across both failures proves it stayed mounted.
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: false, status: 401 })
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
