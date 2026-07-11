import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AdminPage from './AdminPage'

// Reveal's visibility guarantees (reduced-motion / no-IntersectionObserver)
// are covered once in src/components/Reveal.test.jsx — not repeated per page.
// A 404 from /api/forecast makes AdminProvider fall back to an empty forecast,
// so AdminLayout mounts with a full, valid state and no real network.
function renderPage() {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ status: 404, ok: false, json: async () => null }),
  )
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <AdminPage />
    </MemoryRouter>,
  )
}

describe('AdminPage editor section', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the editor section with the reveal class and the active editor inside it', async () => {
    const { container } = renderPage()

    // Once state loads, AdminLayout renders; the day editor is the default panel.
    const heading = await screen.findByText('Édition')
    const section = container.querySelector('section.adm-editor-section')
    expect(section).not.toBeNull()
    // Routed through Reveal, so it also carries the reveal class alongside its own.
    expect(section).toHaveClass('reveal')
    // The active editor renders inside that same section.
    expect(section).toContainElement(heading)
  })

  it('swaps editor content on selection change while the section stays mounted (no re-reveal) on desktop', async () => {
    // Default test matchMedia reports no match, i.e. a desktop viewport.
    const { container } = renderPage()

    await screen.findByText('Édition')
    const section = container.querySelector('section.adm-editor-section')

    // Switch to the Note de Nicolas panel via the sidebar.
    fireEvent.click(screen.getByRole('button', { name: /Note de Nicolas/ }))
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Note de Nicolas' })).toBeInTheDocument(),
    )

    // Same section element stayed mounted — content swapped in place.
    const sectionAfter = container.querySelector('section.adm-editor-section')
    expect(sectionAfter).toBe(section)
    expect(sectionAfter).toContainElement(screen.getByRole('heading', { name: 'Note de Nicolas' }))
  })

  it('remounts the editor section on mobile so it re-reveals each time it opens', async () => {
    // Simulate a mobile viewport (<=720px): opening a day swaps the list out for
    // the editor, so the editor should replay its entrance animation on open.
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ status: 404, ok: false, json: async () => null }),
    )
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query) => ({
        matches: query === '(max-width: 720px)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    )

    const { container } = render(
      <MemoryRouter initialEntries={['/admin']}>
        <AdminPage />
      </MemoryRouter>,
    )

    await screen.findByText('Édition')
    const section = container.querySelector('section.adm-editor-section')

    fireEvent.click(screen.getByRole('button', { name: /Note de Nicolas/ }))
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Note de Nicolas' })).toBeInTheDocument(),
    )

    // A different section element — it remounted, replaying the reveal.
    const sectionAfter = container.querySelector('section.adm-editor-section')
    expect(sectionAfter).not.toBe(section)
    expect(sectionAfter).toHaveClass('reveal')
  })
})