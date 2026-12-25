import WeatherIcon from '../../components/WeatherIcon'
import { WIND, addDays } from '../../sky/bulletin'
import { TYPE_LABEL } from '../../theme'
import { dayName, isFilled, isHidden, longDate, precipLabel, withWeather } from '../editor'
import { useAdmin } from '../useAdmin'
import { NoneGlyph, PlusGlyph, WindArrow } from './Glyphs'
import NumberField from './NumberField'
import PickerCell from './PickerCell'
import TitleField from './TitleField'
import UnsureSwitch from './UnsureSwitch'
import WeatherGrid from './WeatherGrid'
import WindRose from './WindRose'

const COLUMNS = ['Jour', 'Matin', 'Après-midi', 'Titre affiché', 'Minimum', 'Maximum', 'Pluie, neige', 'Vent', 'À confirmer']
// À partir de cette ligne, les choix s'ouvrent vers le haut.
const FIRST_UP = 4

function WeatherCell({ day, part, name, up, onChange }) {
  const type = day[part]
  const half = part === 'am' ? 'Matin' : 'Après-midi'
  return (
    <PickerCell
      up={up}
      trigger={(props) => (
        <button
          {...props}
          className={`adm-weather${type ? '' : ' is-empty'}`}
          aria-label={`${name}, ${half.toLowerCase()} : ${type ? TYPE_LABEL[type] : 'à choisir'}`}
          title={type ? TYPE_LABEL[type] : 'Choisir le temps'}
        >
          {type ? <WeatherIcon type={type} label="" /> : <PlusGlyph />}
        </button>
      )}
    >
      {(close) => (
        <WeatherGrid
          value={type}
          label={half}
          onChange={(next) => {
            onChange(withWeather(day, part, next))
            close()
          }}
        />
      )}
    </PickerCell>
  )
}

function DayRow({ index }) {
  const { state, patchDay } = useAdmin()
  const day = state.days[index]
  const name = dayName(state, index)
  const up = index >= FIRST_UP
  const onChange = (p) => patchDay(index, p)
  const number = (field, label) => (
    <NumberField day={day} index={index} field={field} label={`${name}, ${label}`} onChange={onChange} />
  )

  return (
    <tr className={isFilled(day) ? undefined : 'is-new'}>
      <th scope="row">
        <strong>{name}</strong>
        {index === 1 && <span>{longDate(addDays(state.startDate, 1))}</span>}
      </th>
      <WeatherCell day={day} part="am" name={name} up={up} onChange={onChange} />
      <WeatherCell day={day} part="pm" name={name} up={up} onChange={onChange} />
      <td className="adm-title-cell">
        {isFilled(day) ? (
          <TitleField day={day} onChange={onChange} aria-label={`${name}, titre affiché`} />
        ) : (
          <span className="adm-to-fill">À remplir</span>
        )}
      </td>
      <td>{number('min', 'minimum')}</td>
      <td>{number('max', 'maximum')}</td>
      <td>{number('pop', precipLabel(day).toLowerCase())}</td>
      <PickerCell
        up={up}
        right
        trigger={(props) => (
          <span className="adm-wind">
            {number('wind', 'vent')}
            <button
              {...props}
              className={`adm-wind-dir${isHidden(day, index, 'wind') ? ' is-pale' : ''}`}
              aria-label={`${name}, direction : ${day.windDir ? `vent ${WIND[day.windDir].from}` : 'à choisir'}`}
              title={day.windDir ? `Vent ${WIND[day.windDir].from}` : 'Choisir la direction'}
            >
              {day.windDir ? <WindArrow dir={day.windDir} /> : <NoneGlyph />}
            </button>
          </span>
        )}
      >
        {(close) => (
          <WindRose
            value={day.windDir}
            onChange={(windDir) => {
              onChange({ windDir })
              close()
            }}
          />
        )}
      </PickerCell>
      <td><UnsureSwitch day={day} label={`${name}, à confirmer`} onChange={onChange} /></td>
    </tr>
  )
}

/** Ordinateur : toute la semaine sur un écran. */
export default function WeekTable() {
  const { state } = useAdmin()
  return (
    <>
      <table className="adm-week">
        <thead>
          <tr>{COLUMNS.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {state.days.map((d, i) => <DayRow key={d.id} index={i} />)}
        </tbody>
      </table>
      <p className="adm-week-hint">En gris : trop faible pour être affiché sur le site.</p>
    </>
  )
}
