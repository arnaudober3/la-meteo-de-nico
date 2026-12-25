import { useEffect, useMemo, useState } from 'react'
import { normalizeVigilances } from './vigilance'
import { checkAuth } from './admin/auth'
import { useTheme } from './theme/ThemeProvider'
import { activeVigilances, isEvening, readBulletin } from './sky/bulletin'
import { useBulletin, useParisNow } from './sky/useBulletin'
import Today from './components/Today'
import NextDays from './components/NextDays'
import VigilanceBanner, { StaleBanner } from './components/VigilanceBanner'
import { LoadingPage, MessagePage } from './components/BulletinStates'
import './sky/sky.css'

const THEME_LABEL = { light: 'clair', dark: 'sombre', auto: 'automatique' }

function App() {
  const { status, forecast, offline, retry } = useBulletin()
  const now = useParisNow()
  const { mode, resolved, cycle } = useTheme()
  const [isAdmin, setIsAdmin] = useState(false)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    let cancelled = false
    checkAuth().then((valid) => {
      if (cancelled) return
      setIsAdmin(valid)
      // Nicolas ne compte pas dans ses propres lecteurs.
      if (!valid) fetch('/api/visit', { method: 'POST' }).catch(() => {})
    })
    return () => { cancelled = true }
  }, [])

  const evening = isEvening(now)
  // En automatique, la page s'assombrit aussi le soir. Un choix explicite l'emporte.
  const dark = resolved === 'dark' || (mode === 'auto' && evening)
  const city = forecast?.city ?? 'Mulhouse'
  const bulletin = useMemo(() => readBulletin(forecast, now), [forecast, now])

  const retryButton = <button type="button" className="sky-button" onClick={retry}>Réessayer</button>

  let page
  if (status === 'loading') {
    page = <LoadingPage city={city} dark={dark} />
  } else if (status === 'error' || (offline && !bulletin)) {
    page = (
      <MessagePage
        city={city} dark={dark}
        title="Bulletin impossible à charger"
        text="Vérifiez votre connexion, puis réessayez."
      >
        {retryButton}
      </MessagePage>
    )
  } else if (!bulletin) {
    page = (
      <MessagePage
        city={city} dark={dark}
        title="Pas de bulletin aujourd'hui"
        text={status === 'empty' ? "Nicolas n'a pas encore publié." : "Nicolas n'a pas publié depuis plusieurs jours."}
      >
        <a href="https://meteofrance.com/">Voir Météo-France</a>
      </MessagePage>
    )
  } else {
    const vigilances = bulletin.stale
      ? []
      : activeVigilances(normalizeVigilances(forecast), now, forecast.lastUpdate)
    page = (
      <>
        {offline && (
          <div role="status" className="sky-notice">
            <span>Hors connexion, dernier bulletin reçu.</span>
            {retryButton}
          </div>
        )}
        {bulletin.stale && !offline && <StaleBanner from={bulletin.stale} />}
        <VigilanceBanner vigilances={vigilances} evening={evening} />
        <main>
          <Today day={bulletin.hero} city={city} published={bulletin.published} dark={dark} playing={playing} />
          {bulletin.advice && (
            <section className="sky-advice">
              <p>{bulletin.advice} <span>{bulletin.signature}</span></p>
            </section>
          )}
          <NextDays days={bulletin.rows} />
        </main>
        <footer className="sky-footer">
          <span>Données Météo-France</span>
          <div>
            {isAdmin && <a href="/admin">Admin</a>}
            <button type="button" onClick={cycle}>Thème : {THEME_LABEL[mode]}</button>
            <button type="button" className="sky-motion" onClick={() => setPlaying((on) => !on)}>
              {playing ? "Arrêter l'animation" : "Relancer l'animation"}
            </button>
          </div>
        </footer>
      </>
    )
  }

  return <div className="sky-page" data-dark={dark || undefined}>{page}</div>
}

export default App
