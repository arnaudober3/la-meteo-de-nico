import { describe, it, expect } from 'vitest'
import { addDays, lastSevenDays, parisToday } from './dates.js'

describe('dates', () => {
  it('uses the Paris day, not the UTC one', () => {
    expect(parisToday(new Date('2026-12-22T23:30:00Z'))).toBe('2026-12-23')
  })

  it('adds days across months', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
  })

  it('returns the 7 days ending yesterday', () => {
    expect(lastSevenDays('2026-12-23')).toEqual([
      '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21',
      '2026-12-22',
    ])
  })
})
