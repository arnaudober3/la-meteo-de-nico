import { useAdmin } from '../useAdmin'

/** Bandeau rouge quand la publication a échoué ou que la session a expiré. */
export default function PublishAlert({ onReconnect }) {
  const { publishing, publish } = useAdmin()
  if (publishing !== 'failed' && publishing !== 'expired') return null
  const expired = publishing === 'expired'
  return (
    <div role="alert" className="adm-alert">
      <span>
        <strong>{expired ? 'Vous avez été déconnecté.' : "Le bulletin n'a pas pu être publié."}</strong>{' '}
        Vos changements sont gardés.
      </span>
      <button type="button" className="adm-btn is-light" onClick={expired ? onReconnect : publish}>
        {expired ? 'Se reconnecter' : 'Réessayer'}
      </button>
    </div>
  )
}
