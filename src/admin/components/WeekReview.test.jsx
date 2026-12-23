import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { SAMPLE_WEEK } from '../weekReview'
import WeekReview from './WeekReview'

const renderWeek = (week = SAMPLE_WEEK) =>
  render(
    <ThemeProvider>
      <WeekReview week={week} />
    </ThemeProvider>,
  )

describe('WeekReview', () => {
  it('sums up the week and compares each day', () => {
    const { container } = renderWeek()
    expect(container.querySelector('.adm-week-summary')).toHaveTextContent(
      'Vous étiez à 1,1° près en moyenne, avec le bon temps 5 jours sur 7.',
    )
    expect(screen.getAllByRole('img', { name: /^Prévu de/ })).toHaveLength(7)
    expect(screen.getAllByText('comme prévu')).toHaveLength(5)
  })

  it('shows the observed weather only when it differs from the forecast', () => {
    renderWeek()
    expect(screen.getAllByRole('img', { name: /^Observé :/ })).toHaveLength(2)
    expect(screen.getByRole('img', { name: 'Observé : Brouillard' })).toBeInTheDocument()
  })

  it('flags sample data, and only sample data', () => {
    const { unmount } = renderWeek()
    expect(screen.getByText("Données d'exemple")).toBeInTheDocument()
    unmount()
    renderWeek({ ...SAMPLE_WEEK, sample: false })
    expect(screen.queryByText("Données d'exemple")).toBeNull()
  })
})
