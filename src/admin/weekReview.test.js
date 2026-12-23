import { describe, it, expect } from 'vitest'
import {
  dayGap, formatGap, highlightSentence, periodLabel, readersSentence, summarize, tempScale,
  weekdayLabel,
} from './weekReview'
import { WEEK } from '../test/weekFixture'

describe('weekReview', () => {
  it('averages the absolute min and max gaps of a day', () => {
    const day = {
      forecast: { type: 'partly', min: 3, max: 7 },
      observed: { type: 'fog', min: 1, max: 4 },
    }
    expect(dayGap(day)).toBe(2.5)
  })

  it('summarizes the week: average gap and days with the right weather', () => {
    const { averageGap, matches, total } = summarize(WEEK)
    expect(formatGap(averageGap)).toBe('1,1°')
    expect(matches).toBe(5)
    expect(total).toBe(7)
  })

  it('always shows one decimal in gaps', () => {
    expect(formatGap(1)).toBe('1,0°')
  })

  it('builds a shared scale with a 1° margin and a tick every 5°', () => {
    const { ticks, percent } = tempScale(WEEK) // -4° → 10°
    expect(ticks.map((v) => v + 0)).toEqual([0, 5])
    expect(percent(-4)).toBe(0)
    expect(percent(10)).toBe(100)
    expect(percent(0)).toBeCloseTo(28.6, 1)
  })

  it('labels weekdays and periods, including across two months', () => {
    expect(weekdayLabel('2026-12-14')).toBe('Lun.')
    expect(periodLabel(WEEK)).toBe('Du 14 au 20 décembre')
    expect(periodLabel([{ iso: '2026-12-28' }, { iso: '2027-01-03' }])).toBe(
      'Du 28 décembre au 3 janvier',
    )
  })

  it('highlights the worst day, blaming the weather only when it differed', () => {
    expect(highlightSentence(WEEK)).toBe('Le brouillard de jeudi a coûté 3° sur la maximale.')
    const day = (type, min, max) => ({
      iso: '2026-12-14',
      forecast: { type: 'cloud', min: 1, max: 6 },
      observed: { type, min, max },
    })
    expect(highlightSentence([day('cloud', 1, 8)])).toBe(
      'Lundi, la maximale a fini 2° au-dessus de votre prévision.',
    )
    expect(highlightSentence([day('partly', 4, 7)])).toBe(
      'Les éclaircies de lundi ont ajouté 3° à la minimale.',
    )
    expect(highlightSentence([day('sun', 1, 6)])).toBe('Températures justes toute la semaine.')
  })

  it('sums up readers, with the vigilance of the busiest day', () => {
    expect(readersSentence(WEEK)).toBe(
      '312 visites, dont 58 jeudi pendant la vigilance orange.',
    )
    expect(readersSentence(WEEK.map((d) => ({ ...d, visits: 0 })))).toBe('Aucune visite comptée.')
    expect(readersSentence([{ ...WEEK[0], visits: 1 }])).toBe('1 visite, lundi.')
  })
})
