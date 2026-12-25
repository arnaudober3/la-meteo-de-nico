const OFFICIAL_URL = 'https://vigilance.meteofrance.fr'

/** Vigilances en cours, la plus sévère d'abord : elle donne sa couleur au bandeau. */
export default function VigilanceBanner({ vigilances, evening }) {
  if (!vigilances.length) return null
  const [main, ...others] = vigilances
  return (
    <div role="status" className={`sky-vigilance is-${main.level}`}>
      <span>
        {evening && <>Ce soir<br /></>}
        <strong>Vigilance {main.levelLabel.toLowerCase()}, {main.pheno}</strong>
        {main.window && <><br />{main.window}</>}
        {others.map((v) => (
          <span key={`${v.level}-${v.pheno}`} className="sky-vigilance-other">
            {v.levelLabel}, {v.pheno}{v.window && <> <span>{v.window}</span></>}
          </span>
        ))}
      </span>
      <a href={OFFICIAL_URL}>Consignes officielles</a>
    </div>
  )
}

/** Bandeau d'un bulletin qui n'est pas du jour : les vigilances sont à lire ailleurs. */
export function StaleBanner({ from }) {
  return (
    <div role="status" className="sky-notice">
      <span>Pas encore de bulletin. Voici la prévision {from}.</span>
      <a href={OFFICIAL_URL}>Vigilances officielles</a>
    </div>
  )
}
