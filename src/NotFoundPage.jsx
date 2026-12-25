import { Link } from 'react-router-dom'
import { MessagePage } from './components/BulletinStates'
import { isEvening } from './sky/bulletin'
import { useParisNow } from './sky/useBulletin'
import './sky/sky.css'

function NotFoundPage() {
  // Claire le jour, sombre le soir, comme la page publique.
  const dark = isEvening(useParisNow())

  return (
    <div className="sky-page" data-dark={dark || undefined}>
      <MessagePage
        city="Mulhouse" dark={dark} weather="fog" className="is-lost"
        title="Page introuvable"
        text="Cette page s'est évaporée comme la brume matinale sur le Rhin."
      >
        <Link to="/" className="sky-button">Voir la météo</Link>
      </MessagePage>
    </div>
  )
}

export default NotFoundPage
