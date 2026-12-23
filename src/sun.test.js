import { describe, it, expect } from 'vitest'
import { sunTimes } from './sun'

describe('sunTimes', () => {
  it('matches reference ephemeris times (Mulhouse, 15 May 2026, summer time)', () => {
    expect(sunTimes('2026-05-15')).toEqual({ sunrise: '05:53', sunset: '21:02' })
  })

  it('follows the Paris clock change (29 March 2026)', () => {
    const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
    const before = sunTimes('2026-03-28')
    const after = sunTimes('2026-03-29')
    // +1 h of clock, give or take the ~2 min daily drift.
    expect(Math.abs(minutes(after.sunrise) - minutes(before.sunrise) - 60)).toBeLessThanOrEqual(3)
    expect(Math.abs(minutes(after.sunset) - minutes(before.sunset) - 60)).toBeLessThanOrEqual(3)
  })

  it('returns null without a valid date', () => {
    expect(sunTimes(null)).toBeNull()
    expect(sunTimes('')).toBeNull()
    expect(sunTimes('nope')).toBeNull()
  })
})
