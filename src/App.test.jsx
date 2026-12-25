import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'
import { ThemeProvider } from './theme/ThemeProvider'
import { FORECAST } from './test/forecastFixture'

function renderAt(date, forecast) {
  vi.setSystemTime(new Date(date))
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    if (url !== '/api/forecast') return { ok: true, status: 200, json: async () => ({}) }
    if (forecast instanceof Error) throw forecast
    if (!forecast) return { ok: false, status: 404 }
    return { ok: true, status: 200, json: async () => forecast }
  }))
  return render(<ThemeProvider><App /></ThemeProvider>)
}

function stubMatchMedia(dark) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: dark && query === '(prefers-color-scheme: dark)',
    media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  }))
}

const MORNING = '2026-12-23T09:00:00+01:00'
const EVENING = '2026-12-23T20:00:00+01:00'
const isDark = (container) => container.querySelector('.sky-page').hasAttribute('data-dark')

describe('public page', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.useFakeTimers({ toFake: ['Date'] })
    // Pas de canvas 2D dans jsdom : le ciel animé ne se monte pas.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    stubMatchMedia(false)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("shows today's bulletin, then the next days", async () => {
    const { container } = renderAt(MORNING, FORECAST)
    expect(screen.getByRole('status', { name: 'Chargement du bulletin' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 2, name: 'Averses' })).toBeInTheDocument()
    expect(screen.getByText('70 % de risque de pluie')).toBeInTheDocument()
    expect(screen.getByText(/Prenez un parapluie/)).toBeInTheDocument()
    const rows = within(screen.getByRole('list', { name: 'Les prochains jours' })).getAllByRole('listitem')
    expect(rows).toHaveLength(6)
    expect(within(rows[2]).getByRole('img', { name: 'Matin, neige fondue' })).toBeInTheDocument()
    expect(isDark(container)).toBe(false)
  })

  it('shows a bitter cold day that is still to be confirmed', async () => {
    const [today, ...next] = FORECAST.days
    const cold = { ...today, cond: 'Neige', type: 'snow', am: 'snow', pm: 'sun', min: -12, max: -10, reliability: 50 }
    const { container } = renderAt(MORNING, { ...FORECAST, days: [cold, ...next] })
    const unsure = await screen.findByText('Prévision à confirmer')
    expect(unsure.closest('.sky-fact').querySelector('svg')).toBeInTheDocument()
    expect(container.querySelector('.sky-temps')).toHaveClass('is-wide')
  })

  it('talks about tomorrow in the evening, in dark', async () => {
    const { container } = renderAt(EVENING, FORECAST)
    expect(await screen.findByText('Demain, jeudi 24 décembre')).toBeInTheDocument()
    expect(isDark(container)).toBe(true)
  })

  it('stays light during the day on a dark device', async () => {
    stubMatchMedia(true)
    const { container } = renderAt(MORNING, FORECAST)
    await screen.findByRole('heading', { level: 2, name: 'Averses' })
    expect(isDark(container)).toBe(false)
  })

  it.each([['dark', MORNING, false], ['light', EVENING, true]])(
    'ignores a saved %s theme, which it offers no way to change',
    async (theme, date, dark) => {
      window.localStorage.setItem('theme', theme)
      const { container } = renderAt(date, FORECAST)
      await screen.findByRole('list', { name: 'Les prochains jours' })
      expect(isDark(container)).toBe(dark)
      expect(screen.queryByRole('button', { name: /Thème/ })).toBeNull()
    },
  )

  it('shows the vigilance of the day, but not that of an old bulletin', async () => {
    const vigilances = [{ level: 'orange', pheno: 'neige', start: '', end: '' }]
    const first = renderAt(MORNING, { ...FORECAST, vigilances })
    expect(await screen.findByText('Vigilance orange, neige-verglas')).toBeInTheDocument()
    first.unmount()

    renderAt('2026-12-24T09:00:00+01:00', { ...FORECAST, vigilances })
    expect(await screen.findByText("Pas encore de bulletin. Voici la prévision d'hier.")).toBeInTheDocument()
    expect(screen.queryByText(/Vigilance orange/)).toBeNull()
  })

  it('falls back to the last bulletin received when offline', async () => {
    window.localStorage.setItem('last_forecast', JSON.stringify(FORECAST))
    renderAt(MORNING, new TypeError('Failed to fetch'))
    expect(await screen.findByText('Hors connexion, dernier bulletin reçu.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Averses' })).toBeInTheDocument()
  })

  it('offers to retry when there is nothing to show', async () => {
    renderAt(MORNING, new TypeError('Failed to fetch'))
    expect(await screen.findByRole('heading', { name: 'Bulletin impossible à charger' })).toBeInTheDocument()
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => FORECAST }))
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('heading', { level: 2, name: 'Averses' })).toBeInTheDocument()
  })

  it('says so when there is no valid bulletin', async () => {
    const first = renderAt(MORNING, null)
    expect(await screen.findByText("Nicolas n'a pas encore publié.")).toBeInTheDocument()
    first.unmount()
    renderAt('2027-01-20T09:00:00+01:00', FORECAST)
    expect(await screen.findByText("Nicolas n'a pas publié depuis plusieurs jours.")).toBeInTheDocument()
  })

  it('stops and restarts the animation', async () => {
    renderAt(MORNING, FORECAST)
    fireEvent.click(await screen.findByRole('button', { name: "Arrêter l'animation" }))
    expect(screen.getByRole('button', { name: "Relancer l'animation" })).toBeInTheDocument()
  })
})
