import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AdminCtx } from '../useAdmin'
import VigilanceEditor from './VigilanceEditor'

// The plain action buttons in the vigilance view (add / delete) must follow the
// same style as the other admin buttons: the lightest border (--adm-line) and
// text in --adm-accent. T.line / T.accent resolve to those literal var() strings.

function renderEditor({ vigilances = [], patch = vi.fn() } = {}) {
  const utils = render(
    <AdminCtx.Provider value={{ state: { vigilances }, patch }}>
      <VigilanceEditor />
    </AdminCtx.Provider>,
  )
  return { ...utils, patch }
}

describe('VigilanceEditor button styling', () => {
  it('styles the "Ajouter" button with the lightest border and accent text (empty state)', () => {
    renderEditor({ vigilances: [] })
    const add = screen.getByRole('button', { name: /Ajouter une vigilance/ })
    expect(add.style.border).toContain('var(--adm-line)')
    expect(add.style.border).not.toContain('var(--adm-line-strong)')
    expect(add.style.border).toContain('1px')
    expect(add.style.border).not.toContain('1.5px')
    expect(add.style.color).toBe('var(--adm-accent)')
  })

  it('styles the "Supprimer" button with the lightest border and accent text', () => {
    renderEditor({ vigilances: [{ level: 'jaune', pheno: 'orages', start: '', end: '' }] })
    const del = screen.getByRole('button', { name: /Supprimer la vigilance 1/ })
    expect(del.style.border).toContain('var(--adm-line)')
    expect(del.style.border).not.toContain('var(--adm-line-strong)')
    expect(del.style.border).toContain('1px')
    expect(del.style.border).not.toContain('1.5px')
    expect(del.style.color).toBe('var(--adm-accent)')
  })
})
