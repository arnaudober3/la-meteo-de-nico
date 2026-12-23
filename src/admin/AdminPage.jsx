import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './styles.css'
import AdminProvider from './AdminProvider'
import { useAdmin } from './useAdmin'
import { T, themeStyle } from './theme'
import Reveal from '../components/Reveal'
import AdminHeader from './components/AdminHeader'
import ThemeToggle from '../theme/ThemeToggle'
import SaveBar from './components/SaveBar'
import DayPicker from './components/DayPicker'
import DayEditor from './components/DayEditor'
import AdviceEditor from './components/AdviceEditor'
import VigilanceEditor from './components/VigilanceEditor'
import WeekReview from './components/WeekReview'
import { SAMPLE_WEEK } from './weekReview'
import { clearToken } from './auth'

function AdminLayout() {
  const { state, save, dirty } = useAdmin()
  const [selectedId, setSelectedId] = useState(state.days[0].id)
  const [mobileView, setMobileView] = useState('list')
  // Bumped on each mobile open to remount (and re-reveal) the editor section.
  const [editorRevealKey, setEditorRevealKey] = useState(0)
  const navigate = useNavigate()

  // On mobile (<=720px) the editor is a separate view that slides in over the
  // day list, so it should replay its entrance animation each time it opens.
  // On desktop both panels are always visible, so it reveals only once.
  const isMobileViewport = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(max-width: 720px)').matches

  function handleLogout() {
    clearToken()
    navigate('/', { replace: true })
  }

  const day = selectedId.startsWith('__')
    ? null
    : state.days.find((d) => d.id === selectedId) ?? state.days[0]

  const handleSelect = (id) => {
    setSelectedId(id)
    setMobileView('edit')
    if (isMobileViewport()) setEditorRevealKey((k) => k + 1)
  }

  return (
    <div
      style={{
        ...themeStyle,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <AdminHeader
        title="Éditeur de prévisions"
        subtitle={`${state.city}, ${state.region}`}
      >
        {mobileView !== 'list' && (
          <button
            type="button"
            className="adm-btn ghost adm-mobile-back"
            onClick={() => setMobileView('list')}
            aria-label="Retour à la liste"
          >
            ←
          </button>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <SaveBar onSave={save} dirty={dirty} lastUpdate={state.lastUpdate} />
          <button
            type="button"
            className="adm-btn ghost"
            onClick={handleLogout}
            title="Se déconnecter"
            style={{ color: T.accent }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', display: 'block' }}>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
          {/* Toggle last = rightmost, mirroring the public site header. */}
          <ThemeToggle />
        </div>
      </AdminHeader>

      <div
        className={`adm-layout-grid adm-mobile-${mobileView}`}
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: '280px 1fr',
          minHeight: 0,
        }}
      >
        <DayPicker selectedId={selectedId} onSelect={handleSelect} />
        <Reveal
          key={editorRevealKey}
          as="section"
          className="adm-editor-section"
          style={{ overflow: 'auto', background: T.bg }}
        >
          {selectedId === '__vigilance' ? (
            <VigilanceEditor />
          ) : selectedId === '__advice' ? (
            <AdviceEditor />
          ) : selectedId === '__week' ? (
            <WeekReview week={SAMPLE_WEEK} />
          ) : (
            <DayEditor day={day} />
          )}
        </Reveal>
      </div>
    </div>
  )
}

function AdminGate() {
  const { state } = useAdmin()
  if (!state) {
    return (
      <div
        style={{
          ...themeStyle,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          fontSize: 11,
          letterSpacing: '.18em',
          textTransform: 'uppercase',
          color: T.inkFaint,
        }}
      >
        Chargement…
      </div>
    )
  }
  return <AdminLayout />
}

export default function AdminPage() {
  return (
    <AdminProvider>
      <AdminGate />
    </AdminProvider>
  )
}
