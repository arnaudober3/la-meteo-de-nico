import WeatherIcon from '../../components/WeatherIcon'
import { degrees } from '../../sky/bulletin'
import { dayName, daySummary, isFilled } from '../editor'
import { useAdmin } from '../useAdmin'
import { PlusGlyph } from './Glyphs'

function DayIcons({ day }) {
  if (!isFilled(day)) return <span className="adm-day-icons is-empty"><PlusGlyph /></span>
  if (day.am === day.pm) return <span className="adm-day-icons"><WeatherIcon type={day.am} label="" /></span>
  return (
    <span className="adm-day-icons is-pair">
      <WeatherIcon type={day.am} label="" />
      <WeatherIcon type={day.pm} label="" />
    </span>
  )
}

/** Téléphone : la semaine en liste, chaque jour s'ouvre seul. */
export default function DayList({ onOpen }) {
  const { state } = useAdmin()
  return (
    <ol className="adm-days">
      {state.days.map((day, i) => {
        const { text, tone } = daySummary(day)
        return (
          <li key={day.id} className={isFilled(day) ? undefined : 'is-new'}>
            <button type="button" onClick={() => onOpen(i)}>
              <span className="adm-day-text">
                <strong>{dayName(state, i)}</strong>
                <span className={tone ? `is-${tone}` : undefined}>{text}</span>
              </span>
              <DayIcons day={day} />
              <span className="adm-day-temps">
                {day.min != null && <span>{degrees(day.min)}</span>}
                {day.max != null && <strong>{degrees(day.max)}</strong>}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
