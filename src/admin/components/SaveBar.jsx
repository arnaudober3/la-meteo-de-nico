import { T } from '../theme'

export default function SaveBar({ onSave, dirty, lastUpdate }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ fontFamily: T.mono, fontSize: 11, color: T.inkFaint }}>
        {dirty ? '● modifications non sauvegardées' : `mis à jour à ${lastUpdate}`}
      </span>
      <button type="button" className="ad-btn ghost">
        Aperçu
      </button>
      <button type="button" className="ad-btn primary" onClick={onSave} disabled={!dirty}>
        Publier
      </button>
    </div>
  )
}
