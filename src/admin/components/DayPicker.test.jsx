import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { AdminCtx } from '../useAdmin'
import DayPicker from './DayPicker'

// Reveal's visibility guarantees (reduced-motion / no-IntersectionObserver)
// are covered once in src/components/Reveal.test.jsx — not repeated per page.
// In jsdom IntersectionObserver is undefined, so Reveal reveals on mount and
// every row is immediately clickable.

const DAYS = [
  { id: 'd0', day: 'LUNDI', date: 1, type: 'sun', cond: 'Ensoleillé', min: 8, max: 18 },
  { id: 'd1', day: 'MARDI', date: 2, type: 'cloud', cond: 'Nuageux', min: 7, max: 16 },
  { id: 'd2', day: 'MERCREDI', date: 3, type: 'rain', cond: 'Pluie', min: 6, max: 14 },
  { id: 'd3', day: 'JEUDI', date: 4, type: 'sun', cond: 'Ensoleillé', min: 9, max: 19 },
  { id: 'd4', day: 'VENDREDI', date: 5, type: 'cloud', cond: 'Nuageux', min: 10, max: 20 },
  { id: 'd5', day: 'SAMEDI', date: 6, type: 'rain', cond: 'Averses', min: 8, max: 15 },
  { id: 'd6', day: 'DIMANCHE', date: 7, type: 'sun', cond: 'Dégagé', min: 11, max: 21 },
]

function renderPicker({ selectedId = 'd0', onSelect = vi.fn() } = {}) {
  const utils = render(
    <AdminCtx.Provider value={{ state: { days: DAYS } }}>
      <DayPicker selectedId={selectedId} onSelect={onSelect} />
    </AdminCtx.Provider>,
  )
  return { ...utils, onSelect }
}

describe('DayPicker', () => {
  it('renders all 7 day rows plus the Vigilance, Note and week review buttons', () => {
    renderPicker()
    // 7 day buttons + Vigilance + Note + Les 7 derniers jours = 10 buttons.
    expect(screen.getAllByRole('button')).toHaveLength(10)
    // Menu label uses the plural "Vigilances" (a day can have several).
    expect(screen.getByRole('button', { name: /Vigilances/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /⚠️ Vigilance$/ })).toBeNull()
    expect(screen.getByRole('button', { name: /Note de Nicolas/ })).toBeInTheDocument()
  })

  it('calls onSelect with the day id when a day row is clicked (interactivity through Reveal)', () => {
    const { onSelect } = renderPicker()
    fireEvent.click(screen.getByText('Mardi.').closest('button'))
    expect(onSelect).toHaveBeenCalledWith('d1')
  })

  it('calls onSelect with __vigilance, __advice and __week for the other rows', () => {
    const { onSelect } = renderPicker()
    fireEvent.click(screen.getByRole('button', { name: /Vigilance/ }))
    expect(onSelect).toHaveBeenCalledWith('__vigilance')
    fireEvent.click(screen.getByRole('button', { name: /Note de Nicolas/ }))
    expect(onSelect).toHaveBeenCalledWith('__advice')
    fireEvent.click(screen.getByRole('button', { name: 'Les 7 derniers jours' }))
    expect(onSelect).toHaveBeenCalledWith('__week')
  })

  it('renders the SelectedBar accent on the selected row', () => {
    renderPicker({ selectedId: 'd2' })
    const selectedRow = screen.getByText('Mercredi.').closest('button')
    // SelectedBar is the accent span with width 3 rendered only when selected.
    const bar = selectedRow.querySelector('span[style*="width: 3px"]')
    expect(bar).not.toBeNull()
  })
})