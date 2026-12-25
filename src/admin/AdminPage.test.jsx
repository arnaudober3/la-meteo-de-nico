import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AdminPage from './AdminPage'
import { addDays } from '../sky/bulletin'
import { todayISO } from './editor'
import { setToken } from './auth'

const day = {
  cond: 'Couvert', type: 'cloud', am: 'cloud', pm: 'cloud', min: 1, max: 5,
  pop: 0, wind: 10, windDir: 'N', reliability: null,
}
const bulletin = (p) => ({
  city: 'Mulhouse', region: 'Haut-Rhin', lastUpdate: '07:42', startDate: todayISO(), advice: 'Couvrez-vous.',
  vigilances: [], days: Array.from({ length: 7 }, () => day), ...p,
})

const reply = (status, body) => ({ status, ok: status < 400, json: async () => body })
let get, put

function setWide(wide) {
  vi.stubGlobal('matchMedia', (query) => ({
    matches: wide, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  }))
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/login" element={<p>Connexion</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

const publishButton = () => screen.getByRole('button', { name: 'Publier' })
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('AdminPage', () => {
  beforeEach(() => {
    get = reply(200, bulletin())
    put = reply(200, { lastUpdate: '08:15' })
    setToken('jeton')
    setWide(true)
    vi.stubGlobal('scrollTo', vi.fn())
    vi.stubGlobal('fetch', vi.fn(async (_url, init) => (init?.method === 'PUT' ? put : get)))
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('shows the whole week at once and publishes a change', async () => {
    renderPage()
    expect(await screen.findByText("Publié aujourd'hui à 07:42")).toBeInTheDocument()
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(8)
    expect(publishButton()).toBeDisabled()

    type("Aujourd'hui, maximum", '9')
    expect(screen.getByText('Changements non publiés')).toBeInTheDocument()
    fireEvent.click(publishButton())

    expect(await screen.findByText("Publié aujourd'hui à 08:15")).toBeInTheDocument()
    const [, init] = fetch.mock.calls.find(([, i]) => i?.method === 'PUT')
    expect(JSON.parse(init.body).days[0]).toMatchObject({ max: 9, cond: 'Couvert' })
  })

  it('names the mistake and blocks publishing', async () => {
    renderPage()
    await screen.findByRole('table')
    type('Demain, minimum', '12')
    expect(screen.getByText('Demain : le minimum dépasse le maximum.')).toBeInTheDocument()
    expect(publishButton()).toBeDisabled()
  })

  it('never opens an empty bulletin when loading failed, and retries', async () => {
    get = reply(500)
    renderPage()
    expect(await screen.findByText('Bulletin impossible à charger')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Publier' })).toBeNull()
    get = reply(200, bulletin())
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('table')).toBeInTheDocument()
  })

  it('opens an empty week for the very first bulletin', async () => {
    get = reply(404)
    renderPage()
    expect(await screen.findByText("Remplissez d'abord aujourd'hui")).toBeInTheDocument()
  })

  it("lets yesterday's note be erased, then restored", async () => {
    get = reply(200, bulletin({ startDate: addDays(todayISO(), -1) }))
    renderPage()
    expect(await screen.findByText("Note d'hier")).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Effacer' }))
    expect(screen.getByRole('textbox', { name: /note/i })).toHaveValue('')
    fireEvent.click(screen.getByRole('button', { name: /Annuler|Remettre|Rétablir/ }))
    expect(screen.getByDisplayValue('Couvrez-vous.')).toBeInTheDocument()
  })

  it('keeps the changes when publishing fails', async () => {
    put = reply(500)
    renderPage()
    await screen.findByRole('table')
    type("Aujourd'hui, maximum", '9')
    fireEvent.click(publishButton())
    expect(await screen.findByRole('alert')).toHaveTextContent("Le bulletin n'a pas pu être publié.")
    put = reply(200, { lastUpdate: '08:15' })
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByText("Publié aujourd'hui à 08:15")).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('brings the changes back after the session expired', async () => {
    put = reply(401)
    const { unmount } = renderPage()
    await screen.findByRole('table')
    type("Aujourd'hui, maximum", '9')
    fireEvent.click(publishButton())
    fireEvent.click(await screen.findByRole('button', { name: 'Se reconnecter' }))
    expect(screen.getByText('Connexion')).toBeInTheDocument()

    unmount()
    renderPage()
    expect(await screen.findByLabelText("Aujourd'hui, maximum")).toHaveValue('9')
    expect(screen.getByText('Changements non publiés')).toBeInTheDocument()
  })

  it('chooses the weather in a popover that Escape closes', async () => {
    renderPage()
    await screen.findByRole('table')
    const cell = screen.getAllByRole('button', { name: /Aujourd'hui, matin/i })[0]
    fireEvent.click(cell)
    fireEvent.click(screen.getByRole('button', { name: 'Neige' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Neige' })).toBeNull())
    expect(screen.getByDisplayValue('Neige')).toBeInTheDocument()
    fireEvent.click(cell)
    fireEvent.keyDown(screen.getByRole('button', { name: 'Neige' }), { key: 'Escape' })
    expect(screen.queryByRole('button', { name: 'Neige' })).toBeNull()
  })

  it('edits one day at a time on a phone', async () => {
    setWide(false)
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: /^Demain/ }))
    expect(screen.getByRole('heading', { name: 'Demain' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Retour à la semaine' }))
    expect(screen.getByRole('button', { name: /^Demain/ })).toBeInTheDocument()
  })
})
