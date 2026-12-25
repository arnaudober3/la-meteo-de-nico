import { useState } from 'react'
import WeatherIcon from '../../components/WeatherIcon'
import { WIND } from '../../sky/bulletin'
import { TYPE_LABEL } from '../../theme'
import { dayName, isHidden, precipLabel, stepValue, withWeather } from '../editor'
import { useAdmin } from '../useAdmin'
import { BackGlyph, MinusGlyph, NextGlyph, PlusGlyph } from './Glyphs'
import NumberField from './NumberField'
import TitleField from './TitleField'
import UnsureSwitch from './UnsureSwitch'
import WeatherGrid from './WeatherGrid'
import WindRose from './WindRose'

const HALVES = [
  ['am', 'Matin'],
  ['pm', 'Après-midi'],
]

function StepRow({ day, index, field, label, onChange }) {
  const hidden = Boolean(day[field]) && isHidden(day, index, field)
  const step = (direction) => onChange({ [field]: stepValue(day, field, direction) })
  return (
    <div className="adm-row">
      <span>
        {label}
        {hidden && <small>non affiché</small>}
      </span>
      <button type="button" className="adm-step" aria-label={`${label} : moins`} onClick={() => step(-1)}>
        <MinusGlyph />
      </button>
      <NumberField day={day} index={index} field={field} label={label} onChange={onChange} />
      <button type="button" className="adm-step" aria-label={`${label} : plus`} onClick={() => step(1)}>
        <PlusGlyph />
      </button>
    </div>
  )
}

/** Téléphone : un jour à la fois. */
export default function DayEditor({ index, onOpen, onBack }) {
  const { state, patchDay } = useAdmin()
  const [part, setPart] = useState('am')
  const day = state.days[index]
  const onChange = (p) => patchDay(index, p)
  const row = { day, index, onChange }

  return (
    <>
      <div className="adm-day-head">
        <button type="button" className="adm-btn is-round" aria-label="Retour à la semaine" onClick={onBack}>
          <BackGlyph />
        </button>
        <h1>{dayName(state, index)}</h1>
        {index < state.days.length - 1 && (
          <button type="button" className="adm-btn is-soft" onClick={() => onOpen(index + 1)}>
            {dayName(state, index + 1).split(' ')[0]}
            <NextGlyph />
          </button>
        )}
      </div>

      <div className="adm-halves">
        {HALVES.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={part === key} onClick={() => setPart(key)}>
            {day[key] ? <WeatherIcon type={day[key]} label="" /> : <PlusGlyph />}
            <span>{label}</span>
            <strong>{day[key] ? TYPE_LABEL[day[key]] : 'À choisir'}</strong>
          </button>
        ))}
      </div>
      <WeatherGrid
        value={day[part]}
        label={HALVES.find(([key]) => key === part)[1]}
        onChange={(type) => onChange(withWeather(day, part, type))}
      />

      <label className="adm-title-field">
        Titre affiché
        <TitleField day={day} onChange={onChange} placeholder="Choisissez d'abord le temps" disabled={!day.type} />
      </label>

      <StepRow {...row} field="min" label="Minimum" />
      <StepRow {...row} field="max" label="Maximum" />
      <StepRow {...row} field="pop" label={precipLabel(day)} />
      <StepRow {...row} field="wind" label="Vent" />
      <div className="adm-row is-rose">
        <span>
          Le vent vient
          {day.windDir && <strong>{WIND[day.windDir].from}</strong>}
        </span>
        <WindRose value={day.windDir} onChange={(windDir) => onChange({ windDir })} />
      </div>
      <div className="adm-row">
        <span>À confirmer</span>
        <UnsureSwitch day={day} label="À confirmer" onChange={onChange} />
      </div>
    </>
  )
}
