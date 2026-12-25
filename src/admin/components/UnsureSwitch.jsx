import { isUnsure } from '../../sky/bulletin'
import { withUnsure } from '../editor'

export default function UnsureSwitch({ day, label, onChange }) {
  const on = isUnsure(day)
  return (
    <button
      type="button" role="switch" className="adm-switch" aria-checked={on} aria-label={label}
      onClick={() => onChange(withUnsure(!on))}
    >
      <i />
    </button>
  )
}
