import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'theme'
const MODES = ['light', 'dark', 'auto']
const DARK_QUERY = '(prefers-color-scheme: dark)'

const ThemeContext = createContext(null)

/**
 * Reads the persisted theme mode from localStorage. Any missing, unreadable
 * or unknown value falls back to 'auto'. Never throws (private mode / quota).
 */
function readStoredMode() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (MODES.includes(stored)) return stored
  } catch {
    // localStorage unavailable — fall through to default.
  }
  return 'auto'
}

/**
 * Whether the OS currently prefers a dark color scheme. Guarded so a missing
 * matchMedia (jsdom / SSR) resolves to `false` (i.e. light) without throwing.
 */
function prefersDark() {
  try {
    if (typeof window.matchMedia === 'function') {
      return window.matchMedia(DARK_QUERY).matches
    }
  } catch {
    // matchMedia unavailable — treat as light.
  }
  return false
}

/**
 * Resolves a mode to a concrete theme. 'auto' consults the OS preference;
 * explicit 'dark'/'light' win over the OS.
 */
function resolveMode(mode, systemDark) {
  if (mode === 'dark') return 'dark'
  if (mode === 'light') return 'light'
  return systemDark ? 'dark' : 'light'
}

export function ThemeProvider({ children }) {
  const [mode, setModeState] = useState(readStoredMode)
  const [systemDark, setSystemDark] = useState(prefersDark)

  // In 'auto' mode, follow live OS changes.
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    let mql
    try {
      mql = window.matchMedia(DARK_QUERY)
    } catch {
      return
    }
    const onChange = (event) => setSystemDark(event.matches)
    // Re-sync in case the preference changed between mount and subscription.
    setSystemDark(mql.matches)
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    }
    if (typeof mql.addListener === 'function') {
      mql.addListener(onChange)
      return () => mql.removeListener(onChange)
    }
    return undefined
  }, [])

  const resolved = resolveMode(mode, systemDark)

  // Reflect the resolved theme onto <html> so CSS tokens can read it.
  useEffect(() => {
    document.documentElement.dataset.theme = resolved
  }, [resolved])

  const setMode = useCallback((next) => {
    const value = MODES.includes(next) ? next : 'auto'
    setModeState(value)
    try {
      window.localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // Persistence best-effort; ignore storage failures.
    }
  }, [])

  const cycle = useCallback(() => {
    setModeState((current) => {
      const index = MODES.indexOf(current)
      const next = MODES[(index + 1) % MODES.length]
      try {
        window.localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Ignore storage failures.
      }
      return next
    })
  }, [])

  const value = useMemo(
    () => ({ mode, resolved, systemDark, setMode, cycle }),
    [mode, resolved, systemDark, setMode, cycle],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === null) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

/**
 * Non-throwing read of the resolved theme ('light' | 'dark'). Unlike useTheme,
 * this degrades to 'light' when there is no ThemeProvider above it, so shared
 * leaf components (e.g. inline-SVG icons that must pick theme-aware colors)
 * can be rendered in isolation — in Storybook or provider-less unit tests —
 * without crashing. Inside a provider it is fully reactive to theme changes.
 */
export function useResolvedTheme() {
  const context = useContext(ThemeContext)
  return context === null ? 'light' : context.resolved
}
