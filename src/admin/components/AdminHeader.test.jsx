import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import AdminHeader from './AdminHeader'

// Reveal's visibility guarantees (reduced-motion / no-IntersectionObserver)
// are covered once in src/components/Reveal.test.jsx — not repeated per page.
describe('AdminHeader', () => {
  it('renders title and subtitle inside a reveal element (entrance preserved, copy intact)', () => {
    render(<AdminHeader title="Éditeur de prévisions" subtitle="Paris, Île-de-France" />)

    const title = screen.getByRole('heading', { name: 'Éditeur de prévisions' })
    expect(title).toBeInTheDocument()
    expect(screen.getByText('Paris, Île-de-France')).toBeInTheDocument()

    // The header bar is routed through Reveal, so its root carries `reveal`.
    const header = title.closest('header')
    expect(header).not.toBeNull()
    expect(header).toHaveClass('reveal')
  })

  it('renders its children alongside the title', () => {
    render(
      <AdminHeader title="Éditeur de prévisions" subtitle="Paris, Île-de-France">
        <button type="button">Se déconnecter</button>
      </AdminHeader>,
    )

    expect(screen.getByRole('heading', { name: 'Éditeur de prévisions' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Se déconnecter' })).toBeInTheDocument()
  })
})