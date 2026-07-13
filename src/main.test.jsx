import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider, useTheme } from './theme/ThemeProvider.jsx'

// main.jsx calls createRoot() at import time, so it cannot be imported in a
// unit test. We verify the same composition it sets up: ThemeProvider wrapping
// the router means any descendant route can read the theme context.
function ThemeConsumer() {
  const { resolved } = useTheme()
  return <span data-testid="resolved">{resolved}</span>
}

describe('main app composition', () => {
  it('exposes useTheme to a descendant of the router without throwing', () => {
    expect(() =>
      render(
        <ThemeProvider>
          <MemoryRouter>
            <Routes>
              <Route path="/" element={<ThemeConsumer />} />
            </Routes>
          </MemoryRouter>
        </ThemeProvider>,
      ),
    ).not.toThrow()
    expect(screen.getByTestId('resolved')).toHaveTextContent(/light|dark/)
  })
})
