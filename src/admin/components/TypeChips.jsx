import WeatherIcon from '../WeatherIcon'
import { TYPES, TYPE_LABEL } from '../theme'

export default function TypeChips({ value, onChange, size = 'md' }) {
  const px = size === 'sm' ? 4 : 5
  const pxX = size === 'sm' ? 8 : 10
  return (
    <div className="adm-chip-row">
      {TYPES.map((t) => (
        <button
          key={t}
          type="button"
          className="adm-chip"
          aria-pressed={value === t}
          onClick={() => onChange(t)}
          style={{ padding: `${px}px ${pxX}px` }}
        >
          <WeatherIcon type={t} size={size === 'sm' ? 14 : 16} />
          <span style={{ fontSize: size === 'sm' ? 11 : undefined }}>{TYPE_LABEL[t]}</span>
        </button>
      ))}
    </div>
  )
}
