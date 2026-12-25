import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../sky/sky.css'
import './styles.css'
import AdminProvider from './AdminProvider'
import { clearToken } from './auth'
import { pageTitle } from './editor'
import { useAdmin } from './useAdmin'
import { useWide } from './useWide'
import AdminHeader, { SiteLinks } from './components/AdminHeader'
import { ErrorScreen, LoadingScreen } from './components/AdminStates'
import DayEditor from './components/DayEditor'
import DayList from './components/DayList'
import NoteEditor from './components/NoteEditor'
import PublishAlert from './components/PublishAlert'
import PublishBar from './components/PublishBar'
import VigilanceEditor from './components/VigilanceEditor'
import WeekReview from './components/WeekReview'
import WeekTable from './components/WeekTable'

function AdminLayout() {
  const { state, keepDraft } = useAdmin()
  const wide = useWide()
  const navigate = useNavigate()
  const [view, setView] = useState('bulletin')
  const [openDay, setOpenDay] = useState(null) // téléphone seulement

  const logout = () => {
    clearToken()
    navigate('/', { replace: true })
  }
  const reconnect = () => {
    keepDraft()
    navigate('/admin/login', { replace: true })
  }
  const showDay = (index) => {
    setOpenDay(index)
    window.scrollTo(0, 0)
  }

  const header = <AdminHeader view={view} onView={setView} onLogout={logout} />
  const alert = <PublishAlert onReconnect={reconnect} />

  if (view === 'bilan') {
    return <div className="adm">{header}{alert}<main><WeekReview /></main></div>
  }
  if (wide) {
    return (
      <div className="adm">
        {header}
        {alert}
        <main>
          <div className="adm-title-bar">
            <h1>{pageTitle(state)}</h1>
            <PublishBar />
          </div>
          <VigilanceEditor />
          <WeekTable />
          <NoteEditor />
        </main>
      </div>
    )
  }
  return (
    <div className="adm">
      {openDay == null && header}
      {alert}
      <main>
        {openDay == null ? (
          <>
            <h1>{pageTitle(state)}</h1>
            <VigilanceEditor />
            <DayList onOpen={showDay} />
            <NoteEditor />
            <SiteLinks className="adm-footer-links" onLogout={logout} />
          </>
        ) : (
          <DayEditor key={openDay} index={openDay} onOpen={showDay} onBack={() => showDay(null)} />
        )}
      </main>
      <div className="adm-publish-bar"><PublishBar /></div>
    </div>
  )
}

function AdminGate() {
  const { state, failed, reload } = useAdmin()
  if (failed) return <ErrorScreen onRetry={reload} />
  return state ? <AdminLayout /> : <LoadingScreen />
}

export default function AdminPage() {
  return (
    <AdminProvider>
      <AdminGate />
    </AdminProvider>
  )
}
