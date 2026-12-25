import { useState } from 'react'
import { LIMITS, formatNumber, isHidden, isInvalid, parseNumber, stepValue } from '../editor'

/**
 * Une mesure du jour : min, max, pop ou wind. En gris quand le site ne l'affichera
 * pas, en rouge quand elle est impossible. Flèches haut et bas : un cran.
 */
export default function NumberField({ day, index, field, label, onChange }) {
  // Le texte tel que tapé, tant que le champ a le focus (« − » n'est pas un nombre).
  const [text, setText] = useState(null)
  const set = (value) => onChange({ [field]: value })

  const classes = [
    'adm-number',
    field === 'max' && 'is-bold',
    isHidden(day, index, field) && 'is-pale',
    isInvalid(day, field) && 'is-invalid',
  ].filter(Boolean).join(' ')

  return (
    <label className={classes}>
      <input
        inputMode="numeric"
        autoComplete="off"
        placeholder="–"
        aria-label={label}
        aria-invalid={isInvalid(day, field) || undefined}
        value={text ?? formatNumber(day[field])}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setText(e.target.value)
          set(parseNumber(e.target.value))
        }}
        onBlur={() => setText(null)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
          e.preventDefault()
          setText(null)
          set(stepValue(day, field, e.key === 'ArrowUp' ? 1 : -1))
        }}
      />
      <span>{LIMITS[field].unit}</span>
    </label>
  )
}
