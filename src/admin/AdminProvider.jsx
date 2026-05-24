import { useCallback, useMemo, useState } from 'react'
import { AdminCtx } from './useAdmin'
import { INITIAL_FORECAST } from './initialForecast'
import { publishForecast } from './publish'

export default function AdminProvider({ children }) {
  const [state, setState] = useState(INITIAL_FORECAST)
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

  const save = useCallback(async () => {
    const { lastUpdate } = await publishForecast(state)
    setState((s) => ({ ...s, lastUpdate }))
    setDirty(false)
  }, [state])

  const value = useMemo(
    () => ({ state, patch, patchDay, save, dirty }),
    [state, patch, patchDay, save, dirty],
  )

  return <AdminCtx.Provider value={value}>{children}</AdminCtx.Provider>
}
