import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { WEEK } from '../../test/weekFixture'
import WeekReview from './WeekReview'

function renderWeek(days, { ok = true, status = 200 } = {}) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, status, json: async () => ({ days }) }))
  return render(
    <ThemeProvider>
      <WeekReview />
    </ThemeProvider>,
  )
}

describe('WeekReview', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sums up the week and compares each day', async () => {
    const { container } = renderWeek(WEEK)
    expect(await screen.findAllByRole('img', { name: /^Prévu de/ })).toHaveLength(7)
    expect(container.querySelector('.adm-week-summary')).toHaveTextContent(
      'Vous étiez à 1,1° près en moyenne, avec le bon temps 5 jours sur 7.',
    )
    // Observed weather is named only when it differs from the forecast.
    expect(screen.getAllByText('comme prévu')).toHaveLength(5)
    expect(screen.getAllByRole('img', { name: /^Observé :/ })).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Open-Meteo' })).toBeInTheDocument()
  })

  it('compares only the days that have both a forecast and an observation', async () => {
    const days = WEEK.map((d, i) => (i < 2 ? { ...d, forecast: null } : d))
    renderWeek(days)
    expect(await screen.findAllByRole('img', { name: /^Prévu de/ })).toHaveLength(5)
    expect(screen.getByText('3 jours sur 5')).toBeInTheDocument()
    // The period and the readers still cover the whole week.
    expect(screen.getByText(/Du 14 au 20 décembre/)).toBeInTheDocument()
    expect(screen.getByText(/^312 visites/)).toBeInTheDocument()
  })

  it('explains an empty history', async () => {
    renderWeek(WEEK.map((d) => ({ ...d, forecast: null, observed: null })))
    expect(await screen.findByText(/Pas encore de bilan/)).toBeInTheDocument()
    expect(screen.queryByText('À retenir')).toBeNull()
  })

  it('reports a loading failure', async () => {
    renderWeek([], { ok: false, status: 502 })
    expect(await screen.findByText('Impossible de charger le bilan.')).toBeInTheDocument()
  })
})
