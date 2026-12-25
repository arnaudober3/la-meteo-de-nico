import { TYPE_LABEL } from '../../theme'

/** Le titre affiché sur le site. Vidé, il reprend le nom du temps. */
export default function TitleField({ day, onChange, ...props }) {
  return (
    <input
      className="adm-text"
      autoComplete="off"
      value={day.cond}
      onChange={(e) => onChange({ cond: e.target.value })}
      onBlur={() => {
        if (day.type && !day.cond.trim()) onChange({ cond: TYPE_LABEL[day.type] })
      }}
      {...props}
    />
  )
}
