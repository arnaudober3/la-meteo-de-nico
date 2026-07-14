import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

// Mutable state the mocked useRegisterSW reads from, so each test can control
// the needRefresh flag and inspect the wiring callbacks.
const state = {
  needRefresh: false,
  setNeedRefresh: vi.fn(),
  updateServiceWorker: vi.fn(),
}

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    offlineReady: [false, vi.fn()],
    needRefresh: [state.needRefresh, state.setNeedRefresh],
    updateServiceWorker: state.updateServiceWorker,
  }),
}))

// Imported after the mock so the virtual module resolves.
const { default: PwaUpdatePrompt } = await import('./PwaUpdatePrompt.jsx')

describe('PwaUpdatePrompt', () => {
  beforeEach(() => {
    state.needRefresh = false
    state.setNeedRefresh = vi.fn()
    state.updateServiceWorker = vi.fn()
  })

  it('cache la bannière quand needRefresh est false', () => {
    const { container } = render(<PwaUpdatePrompt />)
    expect(container.firstChild).toBeNull()
    expect(
      screen.queryByText('Une nouvelle version est disponible.'),
    ).not.toBeInTheDocument()
  })

  it('affiche la bannière quand needRefresh est true', () => {
    state.needRefresh = true
    render(<PwaUpdatePrompt />)
    expect(
      screen.getByText('Une nouvelle version est disponible.'),
    ).toBeInTheDocument()
  })

  it('appelle updateServiceWorker(true) au clic sur Recharger', () => {
    state.needRefresh = true
    render(<PwaUpdatePrompt />)
    fireEvent.click(screen.getByRole('button', { name: 'Recharger' }))
    expect(state.updateServiceWorker).toHaveBeenCalledTimes(1)
    expect(state.updateServiceWorker).toHaveBeenCalledWith(true)
  })

  it('appelle setNeedRefresh(false) au clic sur Plus tard', () => {
    state.needRefresh = true
    render(<PwaUpdatePrompt />)
    fireEvent.click(screen.getByRole('button', { name: 'Plus tard' }))
    expect(state.setNeedRefresh).toHaveBeenCalledTimes(1)
    expect(state.setNeedRefresh).toHaveBeenCalledWith(false)
  })
})
