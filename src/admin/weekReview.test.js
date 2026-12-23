import { describe, it, expect } from 'vitest'
import {
  SAMPLE_WEEK, dayGap, formatGap, periodLabel, summarize, tempScale, weekdayLabel,
} from './weekReview'

describe('weekReview', () => {
  it('averages the absolute min and max gaps of a day', () => {
    const day = {
      forecast: { type: 'partly', min: 3, max: 7 },
      observed: { type: 'fog', min: 1, max: 4 },
    }
    expect(dayGap(day)).toBe(2.5)
  })

  it('summarizes the week: average gap and days with the right weather', () => {
    const { averageGap, matches, total } = summarize(SAMPLE_WEEK.days)
    expect(formatGap(averageGap)).toBe('1,1°')
    expect(matches).toBe(5)
    expect(total).toBe(7)
  })

  it('always shows one decimal in gaps', () => {
    expect(formatGap(1)).toBe('1,0°')
  })

  it('builds a shared scale with a 1° margin and a tick every 5°', () => {
    const { ticks, percent } = tempScale(SAMPLE_WEEK.days) // -4° → 10°
    expect(ticks.map((v) => v + 0)).toEqual([0, 5])
    expect(percent(-4)).toBe(0)
    expect(percent(10)).toBe(100)
    expect(percent(0)).toBeCloseTo(28.6, 1)
  })

  it('labels weekdays and periods, including across two months', () => {
    expect(weekdayLabel('2026-12-14')).toBe('Lun.')
    expect(periodLabel(SAMPLE_WEEK.days)).toBe('Du 14 au 20 décembre')
    expect(periodLabel([{ iso: '2026-12-28' }, { iso: '2027-01-03' }])).toBe(
      'Du 28 décembre au 3 janvier',
    )
  })
})
