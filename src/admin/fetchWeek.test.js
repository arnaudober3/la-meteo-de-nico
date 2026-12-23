import { describe, it, expect, afterEach, vi } from 'vitest'
import { fetchWeek } from './fetchWeek'

const FORECAST = { type: 'cloud', min: 0, max: 5 }
const day = (forecast) => ({ iso: '2026-12-14', forecast, visits: 3, vigilance: '' })
const ok = (data) => ({ ok: true, status: 200, json: async () => data })

describe('fetchWeek', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('merges the observations into the days', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(ok({ days: [day(FORECAST)] }))
      .mockResolvedValueOnce(ok({
        daily: { time: ['2026-12-14'], temperature_2m_min: [0.4], temperature_2m_max: [6.2] },
        hourly: { time: ['2026-12-14T12:00'], weather_code: [3] },
      }))
    vi.stubGlobal('fetch', fetchMock)
    const { days, observationsFailed } = await fetchWeek()
    expect(observationsFailed).toBe(false)
    expect(days[0].observed).toEqual({ type: 'cloud', min: 0, max: 6 })
  })

  it('keeps the week when Open-Meteo refuses (429)', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(ok({ days: [day(FORECAST)] }))
      .mockResolvedValueOnce({ ok: false, status: 429 }))
    const { days, observationsFailed } = await fetchWeek()
    expect(observationsFailed).toBe(true)
    expect(days[0]).toMatchObject({ visits: 3, observed: null })
  })

  it('does not call Open-Meteo without any archived forecast', async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok({ days: [day(null)] }))
    vi.stubGlobal('fetch', fetchMock)
    await fetchWeek()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('rejects an expired session', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }))
    await expect(fetchWeek()).rejects.toThrow('Session expirée')
  })
})
