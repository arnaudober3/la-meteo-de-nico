import { useCallback, useEffect, useState } from 'react'
import { parisNow } from './bulletin'

const CACHE_KEY = 'last_forecast'

function readCache() {
  try {
    return JSON.parse(window.localStorage.getItem(CACHE_KEY))
  } catch {
    return null
  }
}

function writeCache(forecast) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(forecast))
  } catch {
    // Stockage indisponible : pas de version hors connexion, rien de plus.
  }
}

/**
 * Charge le bulletin. Sans réseau, retombe sur le dernier reçu (`offline`).
 * status : 'loading' | 'ready' | 'empty' | 'error'.
 */
export function useBulletin() {
  const [state, setState] = useState({ status: 'loading', forecast: null, offline: false })

  const load = useCallback(async () => {
    let res
    try {
      res = await fetch('/api/forecast')
    } catch {
      const cached = readCache()
      return cached
        ? { status: 'ready', forecast: cached, offline: true }
        : { status: 'error', forecast: null, offline: false }
    }
    if (res.status === 404) return { status: 'empty', forecast: null, offline: false }
    try {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const forecast = await res.json()
      writeCache(forecast)
      return { status: 'ready', forecast, offline: false }
    } catch {
      return { status: 'error', forecast: null, offline: false }
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    load().then((next) => { if (!cancelled) setState(next) })
    return () => { cancelled = true }
  }, [load])

  const retry = useCallback(() => {
    // Le dernier bulletin reçu reste affiché pendant le nouvel essai.
    setState((s) => (s.forecast ? s : { ...s, status: 'loading' }))
    load().then(setState)
  }, [load])

  return { ...state, retry }
}

/** Date et heure de Paris, à la minute : la page passe seule en version du soir. */
export function useParisNow() {
  const [now, setNow] = useState(() => parisNow())
  useEffect(() => {
    const id = setInterval(() => setNow(parisNow()), 60_000)
    return () => clearInterval(id)
  }, [])
  return now
}
