import { useState } from 'react'
import './styles.css'
import AdminProvider from './AdminProvider'
import { useAdmin } from './useAdmin'
import { T, themeStyle } from './theme'
import AdminHeader from './components/AdminHeader'
import SaveBar from './components/SaveBar'
import DayPicker from './components/DayPicker'
import DayEditor from './components/DayEditor'
import AdviceEditor from './components/AdviceEditor'

function AdminLayout() {
  const { state, save, dirty } = useAdmin()
  const [selectedId, setSelectedId] = useState(state.days[0].id)
  const day =
    selectedId.startsWith('__')
      ? null
      : state.days.find((d) => d.id === selectedId) ?? state.days[0]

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
        <SaveBar onSave={save} dirty={dirty} lastUpdate={state.lastUpdate} />
      </AdminHeader>

      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: '280px 1fr',
          minHeight: 0,
        }}
      >
        <DayPicker selectedId={selectedId} onSelect={setSelectedId} />
        <section style={{ padding: '32px 40px', overflow: 'auto', background: T.bg }}>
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
