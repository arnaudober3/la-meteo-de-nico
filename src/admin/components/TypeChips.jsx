import WeatherIcon from '../WeatherIcon'
import { TYPES, TYPE_LABEL } from '../theme'

export default function TypeChips({ value, onChange, size = 'md' }) {
  const px = size === 'sm' ? 4 : 5
  const pxX = size === 'sm' ? 8 : 10
  return (
    <div className="ad-chip-row">
      {TYPES.map((t) => (
        <button
          key={t}
          type="button"
          className="ad-chip"
          aria-pressed={value === t}
          onClick={() => onChange(t)}
          style={{ padding: `${px}px ${pxX}px` }}
        >
          <WeatherIcon type={t} size={size === 'sm' ? 14 : 16} />
          {size !== 'sm' && <span>{TYPE_LABEL[t]}</span>}
        </button>
      ))}
    </div>
  )
}
