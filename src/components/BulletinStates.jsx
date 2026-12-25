import Sky from './Sky'
import SkyHeader from './SkyHeader'

/** Premier chargement : la silhouette de la page. */
export function LoadingPage({ city, dark }) {
  return (
    <main role="status" aria-label="Chargement du bulletin">
      <section className="sky-today is-tall">
        <Sky am="cloud" pm="cloud" night={dark} />
        <SkyHeader city={city} />
        <div className="sky-today-body">
          <div className="sky-load" style={{ width: 150, height: 18, marginTop: 4 }} />
          <div className="sky-load" style={{ width: 200, height: 46, marginTop: 10 }} />
          <div className="sky-load" style={{ width: 170, height: 96, marginTop: 28 }} />
          <div className="sky-load" style={{ width: 190, height: 54, marginTop: 26 }} />
        </div>
      </section>
      <section className="sky-advice">
        <div className="sky-load is-plain" style={{ width: 330, height: 20, marginTop: 2 }} />
        <div className="sky-load is-plain" style={{ width: 240, height: 20, margin: '8px 0 2px' }} />
      </section>
      <ol className="sky-days">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} className="sky-day-loading">
            <div className="sky-load is-plain" style={{ width: 92, height: 34 }} />
            <div className="sky-load is-plain" style={{ width: 56, height: 40, borderRadius: 20 }} />
            <div className="sky-load is-plain" style={{ width: 104, height: 14 }} />
          </li>
        ))}
      </ol>
    </main>
  )
}

/** Plein écran quand il n'y a rien à montrer : erreur, aucun bulletin valable, adresse inconnue. */
export function MessagePage({ city, dark, weather = 'cloud', className = '', title, text, children }) {
  return (
    <main className={`sky-message ${className}`}>
      <Sky am={weather} pm={weather} night={dark} className="is-message" />
      <SkyHeader city={city} />
      <div className="sky-message-body">
        <h2>{title}</h2>
        <p>{text}</p>
        {children}
      </div>
    </main>
  )
}
