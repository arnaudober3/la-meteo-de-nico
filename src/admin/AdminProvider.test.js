import { describe, it, expect } from 'vitest'
import { withIds, emptyForecast } from './AdminProvider'
import { normalizeVigilances } from '../vigilance'

// DEV-39: the single `forecast.vigilance` object is replaced by a
// `forecast.vigilances` array. `withIds`/`normalizeVigilances` migrate legacy
// payloads at load time; `emptyForecast` seeds an empty array.
const daysFixture = Array.from({ length: 7 }, (_, i) => ({ cond: '', type: 'sun' }))

describe('normalizeVigilances / withIds', () => {
  it('migrates a legacy vigilance object into a vigilances array', () => {
    const out = withIds({
      vigilance: { level: 'orange', pheno: 'vent', start: '', end: '' },
      days: daysFixture,
    })
    expect(out.vigilances).toEqual([{ level: 'orange', pheno: 'vent', start: '', end: '' }])
    expect(out.vigilance).toBeUndefined()
  })

  it('drops a legacy vigilance with level:none -> empty array', () => {
    const out = withIds({ vigilance: { level: 'none' }, days: daysFixture })
    expect(out.vigilances).toEqual([])
    expect(out.vigilance).toBeUndefined()
  })

  it('keeps an existing vigilances array while filtering level:none / falsy entries', () => {
    const out = withIds({
      vigilances: [
        { level: 'rouge', pheno: 'orages', start: '', end: '' },
        { level: 'none', pheno: 'vent', start: '', end: '' },
        null,
        { level: 'jaune', pheno: 'pluie', start: '', end: '' },
      ],
      days: daysFixture,
    })
    expect(out.vigilances).toEqual([
      { level: 'rouge', pheno: 'orages', start: '', end: '' },
      { level: 'jaune', pheno: 'pluie', start: '', end: '' },
    ])
  })

  it('returns [] when neither vigilance nor vigilances is present', () => {
    expect(normalizeVigilances({})).toEqual([])
  })
})

describe('emptyForecast', () => {
  it('initializes vigilances: [] and carries no legacy vigilance key', () => {
    const fc = emptyForecast('2026-07-14')
    expect(fc.vigilances).toEqual([])
    expect('vigilance' in fc).toBe(false)
  })
})
