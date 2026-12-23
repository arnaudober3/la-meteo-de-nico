import { describe, it, expect } from 'vitest'
import { addDays, lastWeek, parisToday } from './dates.js'

describe('dates', () => {
  it('uses the Paris day, not the UTC one', () => {
    expect(parisToday(new Date('2026-12-22T23:30:00Z'))).toBe('2026-12-23')
  })

  it('adds days across months', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
  })

  it('returns the last completed Monday-to-Sunday week', () => {
    for (const today of ['2026-12-21', '2026-12-23', '2026-12-27']) {
      const week = lastWeek(today)
      expect([week[0], week[6]]).toEqual(['2026-12-14', '2026-12-20'])
    }
  })
})
