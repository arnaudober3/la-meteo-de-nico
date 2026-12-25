import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import NotFoundPage from './NotFoundPage'

function renderAt(date) {
  vi.setSystemTime(new Date(date))
  return render(
    <MemoryRouter initialEntries={['/does-not-exist']}>
      <Routes>
        <Route path="/" element={<p>Accueil</p>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

const MORNING = '2026-12-23T09:00:00+01:00'
const EVENING = '2026-12-23T20:00:00+01:00'

describe('NotFoundPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    // Pas de canvas 2D dans jsdom : le ciel animé ne se monte pas.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('says the page does not exist and leads back to the forecast', () => {
    renderAt(MORNING)
    expect(screen.getByRole('heading', { level: 2, name: 'Page introuvable' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Voir la météo' }))
    expect(screen.getByText('Accueil')).toBeInTheDocument()
  })

  it.each([['light during the day', MORNING, false], ['dark in the evening', EVENING, true]])(
    'is %s',
    (_, date, dark) => {
      const { container } = renderAt(date)
      expect(container.querySelector('.sky-page').hasAttribute('data-dark')).toBe(dark)
    },
  )
})
