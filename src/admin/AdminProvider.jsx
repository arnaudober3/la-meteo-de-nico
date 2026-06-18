import { useCallback, useEffect, useMemo, useState } from 'react'
import { AdminCtx } from './useAdmin'
import { publishForecast } from './publish'

const DAY_ABBR = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM']
const EMPTY_DAY = { cond: '', type: 'sun', min: 0, max: 0, am: 'sun', pm: 'sun', wind: 0, windDir: '', pop: 0, reliability: null }
const EMPTY_VIGILANCE = { level: 'none', pheno: 'orages', start: '', end: '' }

function todayISO() {
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(new Date())
}

function emptyForecast(isoStr) {
  const base = new Date(isoStr + 'T12:00:00')
  return {
    city: 'Mulhouse',
    region: 'Haut-Rhin',
    advice: '',
    vigilance: { ...EMPTY_VIGILANCE },
    startDate: isoStr,
    lastUpdate: '',
    days: Array.from({ length: 7 }, (_, i) => {
      const dt = new Date(base)
      dt.setDate(base.getDate() + i)
      return { ...EMPTY_DAY, id: `d${i}`, day: DAY_ABBR[dt.getDay()], date: dt.getDate() }
    }),
  }
}

function withIds(forecast) {
  return {
    ...forecast,
    vigilance: { ...EMPTY_VIGILANCE, ...(forecast.vigilance ?? {}) },
    days: forecast.days.map((d, i) => ({ ...d, id: `d${i}` })),
  }
}

function advanceToDateSync(s, isoStr) {
  const newBase = new Date(isoStr + 'T12:00:00')
  const oldBase = new Date((s.startDate ?? isoStr) + 'T12:00:00')
  const diff = Math.round((newBase - oldBase) / 86_400_000)
  if (diff <= 0) return s
  const slots = [
    ...s.days.slice(Math.min(diff, 7)),
    ...Array.from({ length: Math.min(diff, 7) }, () => ({ ...EMPTY_DAY })),
  ]
  return {
    ...s,
    startDate: isoStr,
    days: slots.map((d, i) => {
      const dt = new Date(newBase)
      dt.setDate(newBase.getDate() + i)
      return { ...d, id: `d${i}`, day: DAY_ABBR[dt.getDay()], date: dt.getDate() }
    }),
  }
}

export default function AdminProvider({ children }) {
  const [state, setState] = useState(null)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch('/api/forecast')
      .then(async (res) => {
        if (res.status === 404) return null
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        if (cancelled) return
        if (!data) { setState(emptyForecast(todayISO())); return }
        const loaded = withIds(data)
        const today = todayISO()
        if (loaded.startDate < today) {
          setState(advanceToDateSync(loaded, today))
          setDirty(true)
        } else {
          setState(loaded)
        }
      })
      .catch(() => {
        if (!cancelled) setState(emptyForecast(todayISO()))
      })
    return () => { cancelled = true }
  }, [])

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
        while (slots.length < 7) slots.push({ ...EMPTY_DAY })
      } else if (diff < 0) {
        slots = slots.slice(0, Math.max(0, 7 + diff))
        while (slots.length < 7) slots.unshift({ ...EMPTY_DAY })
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
