import { useEffect, useState } from 'react'
import WeatherIcon from '../../components/WeatherIcon'
import { degrees } from '../../sky/bulletin'
import { SessionExpiredError } from '../auth'
import { fetchWeek } from '../fetchWeek'
import { useAdmin } from '../useAdmin'
import { useWide } from '../useWide'
import {
  dayGap, dayLabel, formatGap, highlightSentence, isTypeMatch, periodLabel, readersSentence,
  summarize, tempScale, typeLabel,
} from '../weekReview'
import { Skeleton, SkeletonRows } from './AdminStates'
import { NextGlyph } from './Glyphs'

const BIG_GAP = 2 // degrés

function DayRow({ day, scale, wide }) {
  const { iso, forecast, observed } = day
  const gap = dayGap(day)
  const span = ({ min, max }) => ({
    left: `${scale.percent(min)}%`,
    width: `${scale.percent(max) - scale.percent(min)}%`,
  })
  return (
    <li>
      <strong>{dayLabel(iso, wide ? 'long' : 'short')}</strong>
      <span className="adm-review-icons" role="img" aria-label={typeLabel(day)}>
        <WeatherIcon type={forecast.type} label="" />
        {!isTypeMatch(day) && (
          <>
            <NextGlyph size={14} width={3} />
            <WeatherIcon type={observed.type} label="" />
          </>
        )}
      </span>
      {wide && <span aria-hidden="true">{typeLabel(day)}</span>}
      <span
        className="adm-review-bars"
        role="img"
        aria-label={`Prévu de ${degrees(forecast.min)} à ${degrees(forecast.max)}, observé de ${degrees(observed.min)} à ${degrees(observed.max)}`}
      >
        {scale.ticks.map((v) => <u key={v} style={{ left: `${scale.percent(v)}%` }} />)}
        <i className="is-forecast" style={span(forecast)} />
        <i className="is-observed" style={span(observed)} />
      </span>
      <span className={`adm-review-gap${gap >= BIG_GAP ? ' is-big' : ''}`}>{formatGap(gap)}</span>
    </li>
  )
}

function Comparison({ days, compared }) {
  const wide = useWide()
  const { averageGap, matches, total } = summarize(compared)
  const scale = tempScale(compared)
  return (
    <>
      <h1>
        Vous étiez à {formatGap(averageGap)} près, avec le bon temps {matches} jour{matches > 1 ? 's' : ''} sur {total}
      </h1>
      <p className="adm-muted">
        Votre prévision de la veille, comparée au temps observé à Mulhouse {periodLabel(days)}.
      </p>
      <div className="adm-review-legend">
        <span><i className="is-forecast" />prévu</span>
        <span><i className="is-observed" />observé</span>
      </div>
      <ol>
        <li className="adm-review-scale" aria-hidden="true">
          <span className="adm-review-bars">
            {scale.ticks.map((v) => <b key={v} style={{ left: `${scale.percent(v)}%` }}>{degrees(v)}</b>)}
          </span>
          <span className="adm-review-gap">Écart</span>
        </li>
        {compared.map((day) => <DayRow key={day.iso} day={day} scale={scale} wide={wide} />)}
      </ol>
      <div className="adm-review-facts">
        <p><strong>Plus gros écart</strong>{highlightSentence(compared)}</p>
        <Readers days={days} />
      </div>
      <p className="adm-muted">
        Temps observé : <a href="https://open-meteo.com/">Open-Meteo</a>
      </p>
    </>
  )
}

const Readers = ({ days }) => <p><strong>Lecteurs</strong>{readersSentence(days)}</p>

function Unavailable({ text, onRetry, children }) {
  return (
    <>
      <h1>Bilan indisponible</h1>
      <p>{text}</p>
      <button type="button" className="adm-btn is-primary" onClick={onRetry}>Réessayer</button>
      {children}
    </>
  )
}

export default function WeekReview() {
  const { expireSession } = useAdmin()
  const wide = useWide()
  const [week, setWeek] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchWeek()
      .then((data) => { if (!cancelled) setWeek(data) })
      .catch((err) => {
        if (cancelled) return
        setFailed(true)
        if (err instanceof SessionExpiredError) expireSession()
      })
    return () => { cancelled = true }
  }, [attempt, expireSession])

  const retry = () => {
    setWeek(null)
    setFailed(false)
    setAttempt((n) => n + 1)
  }

  let content
  if (failed) {
    content = <Unavailable text="Le bilan n'a pas pu être chargé." onRetry={retry} />
  } else if (!week) {
    return (
      <section className="adm-review" role="status" aria-label="Chargement du bilan">
        <Skeleton width={wide ? 560 : '100%'} height={wide ? 76 : 64} />
        <div style={{ height: 60 }} />
        <SkeletonRows columns={[[74, 20, 10], [44, 32, 16], [wide ? 260 : 96, 20, 10], [34, 20, 10]]} />
      </section>
    )
  } else {
    // Un jour sans prévision archivée ou sans observation ne se compare pas.
    const compared = week.days.filter((d) => d.forecast && d.observed)
    if (compared.length > 0) {
      content = <Comparison days={week.days} compared={compared} />
    } else if (week.days.some((d) => d.forecast)) {
      content = (
        <Unavailable text="Le temps observé n'a pas pu être récupéré." onRetry={retry}>
          <Readers days={week.days} />
        </Unavailable>
      )
    } else {
      content = (
        <>
          <h1>Pas encore de bilan</h1>
          <p>
            Il compare chaque prévision au temps de la journée. Le premier résultat arrive le
            lendemain de votre première publication.
          </p>
        </>
      )
    }
  }
  return <section className="adm-review">{content}</section>
}
