const VIEWS = [
  ['bulletin', 'Bulletin'],
  ['bilan', 'Bilan'],
]

/** Sans `view` (chargement, erreur) : le nom du site seul. */
export default function AdminHeader({ view, onView, onLogout }) {
  return (
    <header className="adm-header">
      <strong>La Météo de Nico</strong>
      {view && (
        <>
          <nav className="adm-tabs" aria-label="Admin">
            {VIEWS.map(([key, label]) => (
              <button key={key} type="button" aria-current={view === key ? 'page' : undefined} onClick={() => onView(key)}>
                {label}
              </button>
            ))}
          </nav>
          <SiteLinks className="adm-header-links" onLogout={onLogout} />
        </>
      )}
    </header>
  )
}

/** Dans l'en-tête sur ordinateur, en bas de page sur téléphone. */
export function SiteLinks({ className, onLogout }) {
  return (
    <div className={className}>
      <a href="/">Voir le site</a>
      <button type="button" onClick={onLogout}>Se déconnecter</button>
    </div>
  )
}
