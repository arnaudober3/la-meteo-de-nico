import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { ThemeProvider } from './ThemeProvider'
import ThemeToggle from './ThemeToggle'

function renderToggle() {
  return render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  )
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    window.localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders a single icon button', () => {
    renderToggle()
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('exposes an aria-label reflecting the current mode', () => {
    window.localStorage.setItem('theme', 'light')
    renderToggle()
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Thème : clair')
  })

  it('clicking cycles the mode light -> dark and advances the label + icon', () => {
    window.localStorage.setItem('theme', 'light')
    renderToggle()
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-label', 'Thème : clair')
    expect(button.querySelector('[data-icon="sun"]')).not.toBeNull()

    act(() => button.click())

    expect(button).toHaveAttribute('aria-label', 'Thème : sombre')
    expect(button.querySelector('[data-icon="moon"]')).not.toBeNull()
    expect(window.localStorage.getItem('theme')).toBe('dark')
  })

  it('renders a distinct icon for each mode', () => {
    const cases = [
      ['light', 'sun'],
      ['dark', 'moon'],
      ['auto', 'auto'],
    ]
    for (const [stored, icon] of cases) {
      window.localStorage.setItem('theme', stored)
      const { unmount } = renderToggle()
      expect(screen.getByRole('button').querySelector(`[data-icon="${icon}"]`)).not.toBeNull()
      unmount()
    }
  })

  it('colors itself from --c-* tokens so it themes with the page', () => {
    renderToggle()
    const button = screen.getByRole('button')
    // Read the raw inline style string: shorthands with var() are not always
    // reflected onto individual CSSOM properties in jsdom.
    const style = button.getAttribute('style') ?? ''
    expect(style).toContain('var(--c-card)')
    expect(style).toContain('var(--c-hairline)')
    expect(style).toContain('var(--c-ink-soft)')
  })
})
