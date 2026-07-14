import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import UpdateBanner from './UpdateBanner'

describe('UpdateBanner', () => {
  it('ne rend rien quand show est false', () => {
    const { container } = render(
      <UpdateBanner show={false} onReload={() => {}} />,
    )
    expect(container.firstChild).toBeNull()
  })

  it('affiche le message et le bouton Recharger quand show est true', () => {
    render(<UpdateBanner show onReload={() => {}} />)
    expect(
      screen.getByText('Une nouvelle version est disponible.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Recharger' }),
    ).toBeInTheDocument()
  })

  it('appelle onReload au clic sur Recharger', () => {
    const onReload = vi.fn()
    render(<UpdateBanner show onReload={onReload} />)
    fireEvent.click(screen.getByRole('button', { name: 'Recharger' }))
    expect(onReload).toHaveBeenCalledTimes(1)
  })

  it('appelle onDismiss au clic sur la croix quand onDismiss est fourni', () => {
    const onDismiss = vi.fn()
    render(<UpdateBanner show onReload={() => {}} onDismiss={onDismiss} />)
    fireEvent.click(screen.getByRole('button', { name: 'Plus tard' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it("n'affiche pas la croix quand onDismiss est absent", () => {
    render(<UpdateBanner show onReload={() => {}} />)
    expect(
      screen.queryByRole('button', { name: 'Plus tard' }),
    ).not.toBeInTheDocument()
  })
})
