import { typeWord } from '../sky/bulletin'
import WeatherIcon from './WeatherIcon'
import { DropGlyph, SnowGlyph, ThenGlyph } from './SkyGlyphs'

function DayIcons({ day }) {
  if (day.am === day.pm) return <span className="sky-icons"><WeatherIcon type={day.type} /></span>
  return (
    <span className="sky-icons is-pair">
      <WeatherIcon type={day.am} label={`Matin, ${typeWord(day.am)}`} />
      <ThenGlyph />
      <WeatherIcon type={day.pm} label={`puis après-midi, ${typeWord(day.pm)}`} />
    </span>
  )
}

export default function NextDays({ days }) {
  if (!days.length) return null
  return (
    <ol aria-label="Les prochains jours" className="sky-days">
      {days.map((day, i) =>
        day.empty ? (
          <li key={day.iso} className="sky-day-empty">
            <strong>{day.name}</strong>
            <span>Prévision à venir</span>
          </li>
        ) : (
          <li key={day.iso} className="sky-day sky-rise" style={{ '--i': i + 3 }}>
            <div className="sky-day-text">
              <strong className="sky-day-name">{day.name}</strong>
              <div className="sky-day-cond">
                {day.cond}
                {day.notes.length > 0 && (
                  <div className="sky-day-notes">
                    {day.notes.map((note) => <span key={note}>{note}</span>)}
                  </div>
                )}
              </div>
            </div>
            <div className="sky-day-weather">
              <DayIcons day={day} />
              {day.pop && (
                <span className="sky-day-pop">
                  <span role="img" aria-label={day.pop.label}>
                    {day.pop.snow ? <SnowGlyph /> : <DropGlyph />}
                  </span>
                  {day.pop.value}
                </span>
              )}
            </div>
            <div className="sky-day-temps">
              <span className="sky-day-min">{day.min}</span>
              <span className="sky-day-track" aria-hidden="true">
                <i style={day.bar} />
              </span>
              <strong className="sky-day-max">{day.max}</strong>
            </div>
          </li>
        ),
      )}
    </ol>
  )
}
