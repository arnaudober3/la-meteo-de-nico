import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { WEEK } from '../../test/weekFixture'
import { SessionExpiredError } from '../auth'
import { fetchWeek } from '../fetchWeek'
import { AdminCtx } from '../useAdmin'
import WeekReview from './WeekReview'

vi.mock('../fetchWeek', () => ({ fetchWeek: vi.fn() }))

const expireSession = vi.fn()

function renderWeek(days) {
  fetchWeek.mockResolvedValue({ days })
  return renderReview()
}

function renderReview() {
  return render(
    <AdminCtx.Provider value={{ expireSession }}>
      <WeekReview />
    </AdminCtx.Provider>,
  )
}

describe('WeekReview', () => {
  beforeEach(() => {
    fetchWeek.mockReset()
    expireSession.mockReset()
  })

  it('sums up the week and compares each day', async () => {
    renderWeek(WEEK)
    expect(await screen.findAllByRole('img', { name: /^Prévu de/ })).toHaveLength(7)
    expect(screen.getByRole('heading')).toHaveTextContent(
      'Vous étiez à 1,1° près, avec le bon temps 5 jours sur 7',
    )
    // Observed weather is named only when it differs from the forecast.
    expect(screen.getAllByRole('img', { name: /au lieu d/ })).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Open-Meteo' })).toBeInTheDocument()
  })

  it('compares only the days that have both a forecast and an observation', async () => {
    renderWeek(WEEK.map((d, i) => (i < 2 ? { ...d, forecast: null } : d)))
    expect(await screen.findAllByRole('img', { name: /^Prévu de/ })).toHaveLength(5)
    expect(screen.getByRole('heading')).toHaveTextContent('3 jours sur 5')
    // The period and the readers still cover the whole week.
    expect(screen.getByText(/du 14 au 20 décembre/)).toBeInTheDocument()
    expect(screen.getByText(/^312 visites/)).toBeInTheDocument()
  })

  it('explains an empty history', async () => {
    renderWeek(WEEK.map((d) => ({ ...d, forecast: null, observed: null })))
    expect(await screen.findByText('Pas encore de bilan')).toBeInTheDocument()
  })

  it('keeps the readers when only the observations are down', async () => {
    renderWeek(WEEK.map((d) => ({ ...d, observed: null })))
    expect(await screen.findByText('Bilan indisponible')).toBeInTheDocument()
    expect(screen.getByText(/^312 visites/)).toBeInTheDocument()
  })

  it('reports a loading failure', async () => {
    fetchWeek.mockRejectedValue(new Error('HTTP 500'))
    renderReview()
    expect(await screen.findByText("Le bilan n'a pas pu être chargé.")).toBeInTheDocument()
    expect(expireSession).not.toHaveBeenCalled()
  })

  it('reports an expired session', async () => {
    fetchWeek.mockRejectedValue(new SessionExpiredError())
    renderReview()
    await waitFor(() => expect(expireSession).toHaveBeenCalled())
  })
})
