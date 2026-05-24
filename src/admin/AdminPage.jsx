import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './styles.css'
import AdminProvider from './AdminProvider'
import { useAdmin } from './useAdmin'
import { T, themeStyle } from './theme'
import AdminHeader from './components/AdminHeader'
import SaveBar from './components/SaveBar'
import DayPicker from './components/DayPicker'
import DayEditor from './components/DayEditor'
import AdviceEditor from './components/AdviceEditor'
import { clearToken } from './auth'

function AdminLayout() {
  const { state, save, dirty } = useAdmin()
  const [selectedId, setSelectedId] = useState(state.days[0].id)
  const [mobileView, setMobileView] = useState('list')
  const navigate = useNavigate()

  function handleLogout() {
    clearToken()
    navigate('/admin/login', { replace: true })
  }

  const day = selectedId.startsWith('__')
    ? null
    : state.days.find((d) => d.id === selectedId) ?? state.days[0]

  const handleSelect = (id) => {
    setSelectedId(id)
    setMobileView('edit')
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
          >
            ← Retour
          </button>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <SaveBar onSave={save} dirty={dirty} lastUpdate={state.lastUpdate} />
          <button
            type="button"
            className="adm-btn ghost"
            onClick={handleLogout}
            title="Se déconnecter"
            style={{ fontSize: 13, padding: '7px 12px' }}
          >
            Déconnexion
          </button>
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
        <section className="adm-editor-section" style={{ overflow: 'auto', background: T.bg }}>
          {selectedId === '__advice' ? <AdviceEditor /> : <DayEditor day={day} />}
        </section>
      </div>
    </div>
  )
}

export default function AdminPage() {
  return (
    <AdminProvider>
      <AdminLayout />
    </AdminProvider>
  )
}
