import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import WeatherIcon from './WeatherIcon'
import { TYPE_LABEL } from '../theme'

describe('WeatherIcon', () => {
  it('renders nothing for an unknown type', () => {
    const { container } = render(<WeatherIcon type="nope" />)
    expect(container.querySelector('svg')).toBeNull()
  })

  it.each(Object.entries(TYPE_LABEL))('draws %s, named %s', (type, label) => {
    render(<WeatherIcon type={type} />)
    expect(screen.getByRole('img', { name: label }).childElementCount).toBeGreaterThan(0)
  })

  it('accepts a more precise name', () => {
    render(<WeatherIcon type="fog" label="Matin, brouillard" />)
    expect(screen.getByRole('img', { name: 'Matin, brouillard' })).toBeInTheDocument()
  })

  it('never shares a gradient between two icons, and never points to a missing one', () => {
    const { container } = render(
      Object.keys(TYPE_LABEL).flatMap((type) => [
        <WeatherIcon key={`${type}1`} type={type} />,
        <WeatherIcon key={`${type}2`} type={type} />,
      ]),
    )
    const ids = [...container.querySelectorAll('[id]')].map((el) => el.id)
    expect(new Set(ids).size).toBe(ids.length)
    const used = [...container.innerHTML.matchAll(/url\((?:&quot;|")?#([^)"&]+)/g)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const id of used) expect(ids).toContain(id)
  })
})
