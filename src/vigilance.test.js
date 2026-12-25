import { describe, it, expect } from 'vitest'
import { sortVigilances } from './vigilance'

describe('sortVigilances', () => {
  it('sorts [jaune, rouge, orange] into [rouge, orange, jaune] (severity desc)', () => {
    const input = [
      { level: 'jaune', pheno: 'orages', start: '', end: '' },
      { level: 'rouge', pheno: 'vent', start: '', end: '' },
      { level: 'orange', pheno: 'pluie', start: '', end: '' },
    ]
    expect(sortVigilances(input).map((v) => v.level)).toEqual(['rouge', 'orange', 'jaune'])
  })

  it('is stable for two equal-level entries (insertion order preserved)', () => {
    const first = { level: 'orange', pheno: 'vent', start: '08:00', end: '' }
    const second = { level: 'orange', pheno: 'pluie', start: '14:00', end: '' }
    const out = sortVigilances([first, second])
    expect(out[0]).toBe(first)
    expect(out[1]).toBe(second)
  })

  it('returns [] for [] and does not mutate the input', () => {
    const input = []
    expect(sortVigilances(input)).toEqual([])

    const list = [
      { level: 'jaune', pheno: 'orages', start: '', end: '' },
      { level: 'rouge', pheno: 'vent', start: '', end: '' },
    ]
    const snapshot = list.map((v) => v.level)
    const out = sortVigilances(list)
    expect(out).not.toBe(list) // new array
    expect(list.map((v) => v.level)).toEqual(snapshot) // input untouched
  })
})
