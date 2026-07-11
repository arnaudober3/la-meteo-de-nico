import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import NotFoundPage from './NotFoundPage'

// Reveal's visibility guarantees (reduced-motion / no-IntersectionObserver)
// are covered once in src/components/Reveal.test.jsx — not repeated per page.
function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/does-not-exist']}>
      <NotFoundPage />
    </MemoryRouter>,
  )
}

describe('NotFoundPage', () => {
  it('renders the key copy', () => {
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