import { useId } from 'react'
import { TYPE_LABEL } from '../theme'

// Icônes des onze temps, viewBox 64×64. Les couleurs viennent des variables
// --s-* de sky.css (via style, car var() ne marche pas dans les attributs SVG),
// donc elles suivent le thème sans rendu React.

const CLOUD = 'M16 41a9.6 9.6 0 0 1-1.4-19.1A14.2 14.2 0 0 1 41.6 17.4 12 12 0 0 1 48.6 41Z'
const DROP = 'M0 0C0 0-3.6 5-3.6 7.6a3.6 3.6 0 0 0 7.2 0C3.6 5 0 0 0 0Z'
const BOLT = 'M35 36L24.5 50h7L28 62.5 42.5 46.5h-7.4L40 36Z'

const stroke = (color, strokeWidth) => ({ fill: 'none', stroke: color, strokeWidth, strokeLinecap: 'round' })

function Gradient({ id, from, to, start = 0 }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset={start} style={{ stopColor: from }} />
      <stop offset="1" style={{ stopColor: to }} />
    </linearGradient>
  )
}

function Cloud({ id, at, scale = 1, tone = 'cloud' }) {
  return (
    <>
      <defs>
        <Gradient id={id} from={`var(--s-${tone}-hi)`} to={`var(--s-${tone}-lo)`} start={0.15} />
      </defs>
      <g transform={`translate(${at}) scale(${scale})`}>
        <path d={CLOUD} style={{ fill: `url(#${id})` }} />
        <path
          d="M12.6 27.5a6 6 0 0 1 5-2.3A11.2 11.2 0 0 1 28.4 14"
          style={{ ...stroke('#FFFFFF', 2.4), opacity: 0.75 }}
        />
      </g>
    </>
  )
}

function Sun({ id, cx, cy, r, rays }) {
  return (
    <>
      <defs><Gradient id={id} from="#FFD95A" to="#FFAE1F" /></defs>
      <path d={rays} style={stroke('#FFB62A', 3)} />
      <circle cx={cx} cy={cy} r={r} style={{ fill: `url(#${id})` }} />
    </>
  )
}

const Drop = ({ at, scale = 1 }) => (
  <path transform={`translate(${at}) rotate(16) scale(${scale})`} d={DROP} style={{ fill: 'var(--s-icon-rain)' }} />
)
const Flake = ({ x, y }) => (
  <path
    d={`M${x - 4.3} ${y - 2.5}l8.6 5M${x} ${y - 5}v10M${x + 4.3} ${y - 2.5}l-8.6 5`}
    style={stroke('var(--s-icon-snow)', 2.3)}
  />
)

const GLYPHS = {
  sun: (id) => (
    <Sun
      id={`${id}s`} cx={32} cy={32} r={13.5}
      rays="M50.6 32.0L55.2 32.0M45.2 18.8L48.4 15.6M32.0 13.4L32.0 8.8M18.8 18.8L15.6 15.6M13.4 32.0L8.8 32.0M18.8 45.2L15.6 48.4M32.0 50.6L32.0 55.2M45.2 45.2L48.4 48.4"
    />
  ),
  partly: (id) => (
    <>
      <Sun
        id={`${id}s`} cx={42} cy={23} r={10.5}
        rays="M56.5 23.0L60.1 23.0M52.2 12.8L54.8 10.2M42.0 8.5L42.0 4.9M31.8 12.8L29.2 10.2M27.5 23.0L23.9 23.0M31.8 33.2L29.2 35.8M42.0 37.5L42.0 41.1M52.2 33.2L54.8 35.8"
      />
      <Cloud id={`${id}n`} at="-1 15" />
    </>
  ),
  cloud: (id) => (
    <>
      <defs><Gradient id={`${id}d`} from="var(--s-dark-hi)" to="var(--s-dark-lo)" /></defs>
      <path transform="translate(22 5) scale(0.72)" d={CLOUD} style={{ fill: `url(#${id}d)` }} />
      <Cloud id={`${id}n`} at="-1 14" scale={1.03} />
    </>
  ),
  rain: (id) => (
    <>
      <Sun
        id={`${id}s`} cx={45} cy={17} r={9}
        rays="M57.4 17.0L60.5 17.0M53.8 8.2L55.9 6.1M45.0 4.6L45.0 1.5M36.2 8.2L34.1 6.1M32.6 17.0L29.5 17.0M36.2 25.8L34.1 27.9M45.0 29.4L45.0 32.5M53.8 25.8L55.9 27.9"
      />
      <Cloud id={`${id}n`} at="1 3" />
      <Drop at="18 47" /><Drop at="31 49" /><Drop at="44 47" />
    </>
  ),
  downpour: (id) => (
    <>
      <Cloud id={`${id}n`} at="1 1" scale={1.04} tone="dark" />
      <path
        d="M15 47l-2.4 8M27 47l-2.4 8M39 47l-2.4 8M51 47l-2.4 8M22 56l-1.5 5M34 56l-1.5 5M46 56l-1.5 5"
        style={stroke('var(--s-icon-rain)', 3.2)}
      />
    </>
  ),
  drizzle: (id) => (
    <>
      <Cloud id={`${id}n`} at="1 3" />
      <path
        d="M16 48l-0.9 3M27 48l-0.9 3M38 48l-0.9 3M49 48l-0.9 3M21 56l-0.9 3M32 56l-0.9 3M43 56l-0.9 3"
        style={stroke('var(--s-icon-rain)', 3)}
      />
    </>
  ),
  storm: (id) => (
    <>
      <Cloud id={`${id}n`} at="1 1" scale={1.04} tone="storm" />
      <Drop at="15 47" scale={0.9} /><Drop at="50 47" scale={0.9} />
      <defs><Gradient id={`${id}s`} from="#FFD95A" to="#FFAE1F" /></defs>
      <path d={BOLT} style={{ fill: `url(#${id}s)`, stroke: 'var(--s-list)', strokeWidth: 1.6, strokeLinejoin: 'round' }} />
    </>
  ),
  snow: (id) => (
    <>
      <Cloud id={`${id}n`} at="1 2" />
      <Flake x={17} y={51} /><Flake x={32} y={56} /><Flake x={47} y={51} />
    </>
  ),
  sleet: (id) => (
    <>
      <Cloud id={`${id}n`} at="1 2" />
      <Drop at="17 47" /><Flake x={32} y={54} /><Drop at="48 47" />
    </>
  ),
  fog: (id) => (
    <>
      <Cloud id={`${id}n`} at="1 -1" />
      <path d="M8 47H44M52 47h4M16 55H54M8 55h1" style={stroke('var(--s-icon-fog)', 4)} />
    </>
  ),
  hail: (id) => (
    <>
      <Cloud id={`${id}n`} at="1 1" scale={1.04} tone="dark" />
      {[[16, 50], [29, 56], [42, 50], [53, 57]].map(([cx, cy]) => (
        <circle
          key={cx} cx={cx} cy={cy} r={3.7}
          style={{ fill: 'var(--s-icon-hail)', stroke: 'var(--s-icon-rain)', strokeWidth: 2.2 }}
        />
      ))}
    </>
  ),
}

/** `label=""` : icône décorative, quand le temps est déjà écrit à côté. */
export default function WeatherIcon({ type, label = TYPE_LABEL[type] }) {
  const id = useId().replace(/\W/g, '')
  const glyph = GLYPHS[type]
  if (!glyph) return null
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }
  return (
    <svg className="sky-icon" {...a11y} viewBox="0 0 64 64">
      {glyph(id)}
    </svg>
  )
}
