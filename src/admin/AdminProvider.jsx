import { useCallback, useMemo, useState } from 'react'
import { AdminCtx } from './useAdmin'
import { INITIAL_FORECAST } from './initialForecast'
import { publishForecast } from './publish'

const DAY_ABBR = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM']
const EMPTY = { cond: '', type: 'sun', min: 0, max: 0, am: 'sun', pm: 'sun', wind: 0, pop: 0, reliability: null }

function applyStartDate(forecast, isoStr) {
  const base = new Date(isoStr + 'T12:00:00')
  return {
    ...forecast,
    startDate: isoStr,
    days: forecast.days.map((d, i) => {
      const dt = new Date(base)
      dt.setDate(base.getDate() + i)
      return { ...d, id: `d${i}`, day: DAY_ABBR[dt.getDay()], date: dt.getDate() }
    }),
  }
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export default function AdminProvider({ children }) {
  const [state, setState] = useState(() => applyStartDate(INITIAL_FORECAST, todayISO()))
  const [dirty, setDirty] = useState(false)

  const patch = useCallback((p) => {
    setState((s) => ({ ...s, ...p }))
    setDirty(true)
  }, [])

  const patchDay = useCallback((id, p) => {
    setState((s) => ({
      ...s,
      days: s.days.map((d) => (d.id === id ? { ...d, ...p } : d)),
    }))
    setDirty(true)
  }, [])

  // Kept for future use (e.g. next-day slide on re-open)
  const advanceToDate = useCallback((isoStr) => {
    const newBase = new Date(isoStr + 'T12:00:00')
    setState((s) => {
      const oldBase = new Date((s.startDate ?? isoStr) + 'T12:00:00')
      const diff = Math.round((newBase - oldBase) / 86_400_000)
      let slots = [...s.days]
      if (diff > 0) {
        slots = slots.slice(Math.min(diff, 7))
        while (slots.length < 7) slots.push({ ...EMPTY })
      } else if (diff < 0) {
        slots = slots.slice(0, Math.max(0, 7 + diff))
        while (slots.length < 7) slots.unshift({ ...EMPTY })
      }
      return {
        ...s,
        startDate: isoStr,
        days: slots.map((d, i) => {
          const dt = new Date(newBase)
          dt.setDate(newBase.getDate() + i)
          return { ...d, id: `d${i}`, day: DAY_ABBR[dt.getDay()], date: dt.getDate() }
        }),
      }
    })
    setDirty(true)
  }, [])

  const save = useCallback(async () => {
    const { lastUpdate } = await publishForecast(state)
    setState((s) => ({ ...s, lastUpdate }))
    setDirty(false)
  }, [state])

  const value = useMemo(
    () => ({ state, patch, patchDay, advanceToDate, save, dirty }),
    [state, patch, patchDay, advanceToDate, save, dirty],
  )

  return <AdminCtx.Provider value={value}>{children}</AdminCtx.Provider>
}
