import { describe, it, expect } from 'vitest'
import {
  dayGap, dayLabel, formatGap, highlightSentence, periodLabel, readersSentence, summarize, tempScale,
  typeLabel,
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

  it('labels days and periods, including across two months', () => {
    expect(dayLabel('2026-12-14')).toBe('Lundi 14')
    expect(dayLabel('2026-12-14', 'short')).toBe('Lun. 14')
    expect(periodLabel(WEEK)).toBe('du 14 au 20 décembre')
    expect(periodLabel([{ iso: '2026-12-28' }, { iso: '2027-01-03' }])).toBe(
      'du 28 décembre au 3 janvier',
    )
  })

  it('says what was seen instead of the forecast', () => {
    const label = (planned, seen) => typeLabel({ forecast: { type: planned }, observed: { type: seen } })
    expect(label('rain', 'rain')).toBe('Averses')
    expect(label('rain', 'downpour')).toBe("Pluie continue au lieu d'averses")
    expect(label('partly', 'sun')).toBe('Ensoleillé au lieu de peu nuageux')
  })

  it('highlights the worst day on its worst temperature', () => {
    expect(highlightSentence(WEEK)).toBe('Jeudi 17, maximum prévu à 7°, observé à 4°.')
    const day = (min, max) => ({
      iso: '2026-12-14',
      forecast: { type: 'cloud', min: 1, max: 6 },
      observed: { type: 'cloud', min, max },
    })
    expect(highlightSentence([day(4, 7)])).toBe('Lundi 14, minimum prévu à 1°, observé à 4°.')
    expect(highlightSentence([day(1, 6)])).toBe('Aucun, toutes vos températures étaient justes.')
  })

  it('sums up readers, with the vigilance of the busiest day', () => {
    expect(readersSentence(WEEK)).toBe(
      '312 visites, dont 58 jeudi 17 pendant la vigilance orange.',
    )
    expect(readersSentence(WEEK.map((d) => ({ ...d, visits: 0 })))).toBe('Aucune visite comptée.')
    expect(readersSentence([{ ...WEEK[0], visits: 1 }])).toBe('1 visite, lundi 14.')
  })
})
