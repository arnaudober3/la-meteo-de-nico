import { useEffect, useState } from 'react'
import { tempColor } from '../../theme'
import WeatherIcon from '../WeatherIcon'
import { fetchWeek } from '../fetchWeek'
import { FR_MONTHS, T, TYPE_LABEL } from '../theme'
import {
  dayGap, formatGap, highlightSentence, isTypeMatch, periodLabel, readersSentence,
  summarize, tempScale, weekdayLabel,
} from '../weekReview'

const META_STYLE = {
  fontFamily: T.mono,
  fontSize: 11,
  letterSpacing: '.06em',
  color: T.inkSoft,
}

const FORECAST_BAR = {
  height: 8,
  boxSizing: 'border-box',
  borderRadius: 999,
  border: `1.5px solid ${T.inkSoft}`,
}

const observedBar = (min, max) => ({
  height: 10,
  borderRadius: 999,
  background: `linear-gradient(to right, ${tempColor(min)}, ${tempColor(max)})`,
})

function LegendItem({ swatch, children }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span aria-hidden="true" style={{ width: 24, ...swatch }} />
      {children}
    </span>
  )
}

function TypeIcon({ prefix, type }) {
  const label = `${prefix} : ${TYPE_LABEL[type]}`
  return (
    <span role="img" aria-label={label} title={label} style={{ display: 'inline-flex' }}>
      <WeatherIcon type={type} size={26} />
    </span>
  )
}

function DayRow({ day, scale }) {
  const { iso, forecast, observed } = day
  const match = isTypeMatch(day)
  const span = ({ min, max }) => ({
    position: 'absolute',
    left: `${scale.percent(min)}%`,
    width: `${scale.percent(max) - scale.percent(min)}%`,
  })

  return (
    <div className="adm-week-row" style={{ borderTop: `1px solid ${T.line}` }}>
      <div>
        <div style={{ fontFamily: T.serif, fontStyle: 'italic', fontSize: 22, lineHeight: 1 }}>
          {weekdayLabel(iso)}
        </div>
        <div style={{ ...META_STYLE, marginTop: 4 }}>
          {iso.slice(8)} {FR_MONTHS[Number(iso.slice(5, 7)) - 1]}
        </div>
      </div>

      <div className="adm-week-type">
        <TypeIcon prefix="Prévu" type={forecast.type} />
        {!match && (
          <>
            <span
              aria-hidden="true"
              style={{ fontFamily: T.mono, fontSize: 11, color: T.inkSoft }}
            >
              →
            </span>
            <TypeIcon prefix="Observé" type={observed.type} />
          </>
        )}
        <span className="adm-week-type-label" style={{ fontSize: 13, color: T.inkSoft }}>
          {match ? 'comme prévu' : TYPE_LABEL[observed.type]}
        </span>
      </div>

      <div
        role="img"
        aria-label={`Prévu de ${forecast.min} à ${forecast.max} degrés, observé de ${observed.min} à ${observed.max} degrés`}
        style={{ position: 'relative', height: 26 }}
      >
        {scale.ticks.map((v) => (
          <span
            key={v}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${scale.percent(v)}%`,
              width: 1,
              background: T.line,
            }}
          />
        ))}
        <div
          title={`Prévu : ${forecast.min}° / ${forecast.max}°`}
          style={{ ...FORECAST_BAR, ...span(forecast), top: 3 }}
        />
        <div
          title={`Observé : ${observed.min}° / ${observed.max}°`}
          style={{ ...observedBar(observed.min, observed.max), ...span(observed), top: 14 }}
        />
      </div>

      <div
        style={{
          textAlign: 'right',
          fontFamily: T.serif,
          fontStyle: 'italic',
          fontSize: 19,
          lineHeight: 1,
        }}
      >
        {formatGap(dayGap(day))}
      </div>
    </div>
  )
}

function Fact({ title, children }) {
  return (
    <div className="adm-week-fact">
      <div
        style={{
          fontFamily: T.mono,
          fontSize: 10,
          letterSpacing: '.14em',
          textTransform: 'uppercase',
          color: T.inkSoft,
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: 6,
          fontFamily: T.serif,
          fontSize: 19,
          lineHeight: 1.35,
          letterSpacing: '-.005em',
        }}
      >
        {children}
      </div>
    </div>
  )
}

export default function WeekReview() {
  const [week, setWeek] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchWeek()
      .then((data) => { if (!cancelled) setWeek(data) })
      .catch(() => { if (!cancelled) setFailed(true) })
    return () => { cancelled = true }
  }, [])

  const days = week?.days
  // Un jour sans prévision archivée ou sans observation ne se compare pas.
  const compared = days?.filter((d) => d.forecast && d.observed) ?? []

  return (
    <div style={{ maxWidth: 720 }}>
      <h2
        style={{
          margin: 0,
          fontFamily: T.serif,
          fontSize: 28,
          fontWeight: 500,
          letterSpacing: '-0.01em',
        }}
      >
        La semaine dernière
      </h2>
      <p style={{ margin: '8px 0 0', color: T.inkSoft, fontSize: 14 }}>
        Vos prévisions de la veille, comparées au temps qu&apos;il a fait.
        {days && ` ${periodLabel(days)}.`}
      </p>

      {failed ? (
        <Message>Impossible de charger le bilan.</Message>
      ) : !days ? (
        <Message>Chargement…</Message>
      ) : week.observationsFailed ? (
        <Message>Observations indisponibles, réessayez plus tard.</Message>
      ) : compared.length === 0 ? (
        <Message>Pas encore de bilan : aucune prévision archivée pour cette semaine.</Message>
      ) : (
        <Comparison days={compared} />
      )}

      {days && (
        <div className="adm-week-facts">
          {compared.length > 0 && <Fact title="À retenir">{highlightSentence(compared)}</Fact>}
          <Fact title="Lecteurs">{readersSentence(days)}</Fact>
        </div>
      )}

      {compared.length > 0 && (
        <div style={{ ...META_STYLE, marginTop: 4 }}>
          Observations :{' '}
          <a href="https://open-meteo.com/" style={{ color: 'inherit' }}>Open-Meteo</a>
        </div>
      )}
    </div>
  )
}

function Message({ children }) {
  return (
    <p style={{ margin: '28px 0 12px', fontFamily: T.serif, fontSize: 22, color: T.inkSoft }}>
      {children}
    </p>
  )
}

function Comparison({ days }) {
  const { averageGap, matches, total } = summarize(days)
  const scale = tempScale(days)

  return (
    <>
      <p className="adm-week-summary" style={{ fontFamily: T.serif }}>
        Vous étiez à <em>{formatGap(averageGap)}</em> près en moyenne, avec le bon temps{' '}
        <em style={{ whiteSpace: 'nowrap' }}>
          {matches} jour{matches > 1 ? 's' : ''} sur {total}
        </em>.
      </p>

      <div
        style={{
          ...META_STYLE,
          margin: '24px 0 12px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px 18px',
        }}
      >
        <LegendItem swatch={FORECAST_BAR}>prévu la veille</LegendItem>
        <LegendItem swatch={observedBar(-5, 10)}>observé</LegendItem>
      </div>

      <div
        style={{
          background: T.card,
          border: `1px solid ${T.line}`,
          borderRadius: 18,
          overflow: 'hidden',
        }}
      >
        <div className="adm-week-row adm-week-head" style={META_STYLE}>
          <span>Jour</span>
          <span>Temps</span>
          <span style={{ position: 'relative' }}>
            {scale.ticks.map((v) => (
              <span
                key={v}
                style={{
                  position: 'absolute',
                  left: `${scale.percent(v)}%`,
                  transform: 'translateX(-50%)',
                }}
              >
                {v}°
              </span>
            ))}
          </span>
          <span style={{ textAlign: 'right' }}>Écart</span>
        </div>
        {days.map((day) => (
          <DayRow key={day.iso} day={day} scale={scale} />
        ))}
      </div>
    </>
  )
}
