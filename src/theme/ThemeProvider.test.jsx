import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { ThemeProvider, useTheme } from './ThemeProvider'

// matchMedia stub for (prefers-color-scheme: dark). Returns a handle so tests
// can flip `matches` and fire the registered 'change' listener.
function stubMatchMedia(initialDark) {
  const state = { matches: initialDark, listeners: new Set() }
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    get matches() {
      return query === '(prefers-color-scheme: dark)' ? state.matches : false
    },
    media: query,
    onchange: null,
    addListener: (cb) => state.listeners.add(cb),
    removeListener: (cb) => state.listeners.delete(cb),
    addEventListener: (_type, cb) => state.listeners.add(cb),
    removeEventListener: (_type, cb) => state.listeners.delete(cb),
    dispatchEvent: () => false,
  }))
  return {
    setDark(next) {
      state.matches = next
      act(() => {
        state.listeners.forEach((cb) => cb({ matches: next }))
      })
    },
  }
}

// Probe component that surfaces the context onto the DOM for assertions.
function Probe() {
  const { mode, resolved, setMode, cycle } = useTheme()
  return (
    <div>
      <span data-testid="mode">{mode}</span>
      <span data-testid="resolved">{resolved}</span>
      <button onClick={() => setMode('dark')}>set-dark</button>
      <button onClick={cycle}>cycle</button>
    </div>
  )
}

function renderProvider() {
  return render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  )
}

describe('ThemeProvider', () => {
  beforeEach(() => {
    window.localStorage.clear()
    delete document.documentElement.dataset.theme
    stubMatchMedia(false)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('defaults to mode "auto" when localStorage is empty', () => {
    renderProvider()
    expect(screen.getByTestId('mode')).toHaveTextContent('auto')
  })

  it('falls back to "auto" for an unknown localStorage value', () => {
    window.localStorage.setItem('theme', 'blue')
    renderProvider()
    expect(screen.getByTestId('mode')).toHaveTextContent('auto')
  })

  it('setMode("dark") sets data-theme to "dark" and persists to localStorage', () => {
    renderProvider()
    act(() => {
      screen.getByText('set-dark').click()
    })
    expect(screen.getByTestId('mode')).toHaveTextContent('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.getItem('theme')).toBe('dark')
  })

  it('cycle() advances light -> dark -> auto -> light', () => {
    window.localStorage.setItem('theme', 'light')
    renderProvider()
    const cycleBtn = screen.getByText('cycle')
    expect(screen.getByTestId('mode')).toHaveTextContent('light')
    act(() => cycleBtn.click())
    expect(screen.getByTestId('mode')).toHaveTextContent('dark')
    act(() => cycleBtn.click())
    expect(screen.getByTestId('mode')).toHaveTextContent('auto')
    act(() => cycleBtn.click())
    expect(screen.getByTestId('mode')).toHaveTextContent('light')
  })

  it('in "auto" mode resolved follows the matchMedia matches value', () => {
    const mm = stubMatchMedia(true)
    renderProvider()
    expect(screen.getByTestId('mode')).toHaveTextContent('auto')
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark')
    mm.setDark(false)
    expect(screen.getByTestId('resolved')).toHaveTextContent('light')
  })

  it('does not throw when matchMedia is undefined', () => {
    vi.stubGlobal('matchMedia', undefined)
    expect(() => renderProvider()).not.toThrow()
    expect(screen.getByTestId('resolved')).toHaveTextContent('light')
  })
})
