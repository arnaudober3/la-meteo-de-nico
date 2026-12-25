import WeatherIcon from '../../components/WeatherIcon'
import { TYPE_LABEL } from '../../theme'

/** Les onze temps, à choisir. */
export default function WeatherGrid({ value, onChange, label }) {
  return (
    <div className="adm-weather-grid" role="group" aria-label={label}>
      {Object.entries(TYPE_LABEL).map(([type, name]) => (
        <button key={type} type="button" aria-pressed={value === type} onClick={() => onChange(type)}>
          <WeatherIcon type={type} label="" />
          <span>{name}</span>
        </button>
      ))}
    </div>
  )
}
