import { describe, it, expect } from 'vitest'
import { dominantType, parseObservations } from './observations.js'

const repeat = (code, n) => Array(n).fill(code)

describe('observations', () => {
  it('ignores a brief shower but keeps a wet day', () => {
    expect(dominantType([...repeat(3, 11), 80, 80])).toBe('cloud')
    expect(dominantType([...repeat(3, 9), ...repeat(61, 4)])).toBe('downpour')
  })

  it('reports a storm even for a single hour', () => {
    expect(dominantType([...repeat(0, 12), 95])).toBe('storm')
  })

  it('returns null without data', () => {
    expect(dominantType([null, null])).toBeNull()
  })

  it('reads daytime hours only, rounds temperatures and skips missing days', () => {
    const hours = Array.from({ length: 24 }, (_, h) => h)
    const result = parseObservations({
      daily: {
        time: ['2026-12-19', '2026-12-20'],
        temperature_2m_min: [-2.6, null],
        temperature_2m_max: [3.4, null],
      },
      hourly: {
        time: hours.map((h) => `2026-12-19T${String(h).padStart(2, '0')}:00`),
        weather_code: hours.map((h) => (h >= 6 && h < 19 ? 2 : 45)),
      },
    })
    expect([...result]).toEqual([['2026-12-19', { type: 'partly', min: -3, max: 3 }]])
  })
})
