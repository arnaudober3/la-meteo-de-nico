import AdminHeader from './AdminHeader'

export const Skeleton = ({ width, height, radius }) => (
  <div className="adm-load" style={{ width, height, borderRadius: radius }} />
)

/** Chargement du bulletin : la silhouette de la page. */
export function LoadingScreen() {
  return (
    <div className="adm" role="status" aria-label="Chargement du bulletin">
      <AdminHeader />
      <main className="adm-loading">
        <Skeleton width={230} height={32} />
        <Skeleton width="100%" height={72} radius={18} />
        <SkeletonRows columns={[[104, 36, 10], [48, 34, 17], [62, 20, 10]]} />
        <Skeleton width="100%" height={150} radius={18} />
      </main>
    </div>
  )
}

export function SkeletonRows({ columns }) {
  return (
    <div className="adm-load-rows">
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i}>
          {columns.map(([width, height, radius], j) => (
            <Skeleton key={j} width={width} height={height} radius={radius} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function ErrorScreen({ onRetry }) {
  return (
    <div className="adm">
      <AdminHeader />
      <main className="adm-message">
        <h1>Bulletin impossible à charger</h1>
        <p>Rien n&apos;a été modifié sur le site. Vérifiez votre connexion, puis réessayez.</p>
        <button type="button" className="adm-btn is-primary" onClick={onRetry}>Réessayer</button>
      </main>
    </div>
  )
}
