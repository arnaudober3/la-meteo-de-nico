import { describe, it, expect } from 'vitest'
import { daysToArchive, highestVigilance, validate } from './forecast.js'

// Minimal valid body (7 days) — vigilances overridden per test.
function baseBody(overrides = {}) {
  const day = { day: 'LUN', date: 1, type: 'sun', am: 'sun', pm: 'sun' }
  return {
    city: 'Testville',
    region: 'Test',
    startDate: '2026-07-14',
    days: Array.from({ length: 7 }, () => ({ ...day })),
    ...overrides,
  }
}

describe('validate() — vigilances (DEV-49 array contract)', () => {
  it('accepts a body with no vigilances field (treated as empty)', () => {
    expect(validate(baseBody())).toBeNull()
  })

  it('accepts an empty vigilances array', () => {
    expect(validate(baseBody({ vigilances: [] }))).toBeNull()
  })

  it('accepts multiple valid vigilances', () => {
    const vigilances = [
      { level: 'rouge', pheno: 'orages', start: '08:00', end: '12:00' },
      { level: 'jaune', pheno: 'vent', start: '', end: '' },
    ]
    expect(validate(baseBody({ vigilances }))).toBeNull()
  })

  it('rejects the legacy per-row level "none"', () => {
    const vigilances = [{ level: 'none', pheno: 'orages' }]
    expect(validate(baseBody({ vigilances }))).toBe('vigilances[0].level invalid')
  })

  it('rejects vigilances that is not an array', () => {
    expect(validate(baseBody({ vigilances: { level: 'jaune', pheno: 'orages' } }))).toBe(
      'vigilances must be an array',
    )
  })

  it('rejects an invalid phenomenon', () => {
    const vigilances = [{ level: 'jaune', pheno: 'tornade' }]
    expect(validate(baseBody({ vigilances }))).toBe('vigilances[0].pheno invalid')
  })

  it('rejects a non-string time window', () => {
    const vigilances = [{ level: 'jaune', pheno: 'orages', start: 800 }]
    expect(validate(baseBody({ vigilances }))).toBe('vigilances[0].start must be a string')
  })
})

describe('archive du suivi', () => {
  it('archives only filled days after today', () => {
    const body = baseBody({ startDate: '2026-07-14' })
    body.days.forEach((d, i) => { d.cond = i === 3 ? '' : 'Ensoleillé' })
    expect(daysToArchive(body, '2026-07-15').map((d) => d.iso)).toEqual([
      '2026-07-16', '2026-07-18', '2026-07-19', '2026-07-20',
    ])
  })

  it('keeps the most severe vigilance', () => {
    expect(highestVigilance([{ level: 'jaune' }, { level: 'rouge' }, { level: 'orange' }])).toBe('rouge')
    expect(highestVigilance(undefined)).toBe('')
  })
})
