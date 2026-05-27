import WeatherIcon from '../WeatherIcon'
import { T, TYPE_LABEL } from '../theme'
import { useAdmin } from '../useAdmin'
import Field from './Field'
import FormSection from './FormSection'
import NumberStep from './NumberStep'
import TypeChips from './TypeChips'

const FR_MONTHS = ['jan', 'fév', 'mar', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc']

function getMonthLabel(startDate, dayIndex) {
  if (!startDate) return ''
  const d = new Date(startDate + 'T12:00:00')
  d.setDate(d.getDate() + dayIndex)
  return FR_MONTHS[d.getMonth()]
}

export default function DayEditor({ day }) {
  const { patchDay, state } = useAdmin()
  const dayLabel = day.day.charAt(0) + day.day.slice(1).toLowerCase()
  const dayIndex = parseInt(day.id.slice(1), 10)
  const month = getMonthLabel(state.startDate, dayIndex)

  return (
    <div style={{ maxWidth: 720 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 28 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 12,
            background: T.cardAlt,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <WeatherIcon type={day.type} size={42} />
        </div>
        <div>
          <div
            style={{
              fontFamily: T.mono,
              fontSize: 10,
              letterSpacing: '.16em',
              textTransform: 'uppercase',
              color: T.inkFaint,
            }}
          >
            Édition
          </div>
          <h2
            style={{
              margin: '4px 0 0',
              fontFamily: T.serif,
              fontSize: 28,
              fontWeight: 500,
              letterSpacing: '-0.01em',
            }}
          >
            {dayLabel}. {String(day.date).padStart(2, '0')} {month}
          </h2>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

        <FormSection title="Météo">
          <Field label="Condition" style={{ marginBottom: 14 }}>
            <input
              className="adm-input"
              value={day.cond}
              onChange={(e) => patchDay(day.id, { cond: e.target.value })}
            />
          </Field>
          <Field label="Vue d'ensemble" style={{ marginBottom: 14 }}>
            <TypeChips
              value={day.type}
              onChange={(v) => patchDay(day.id, { type: v, cond: TYPE_LABEL[v] })}
            />
          </Field>
          <div className="adm-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Matin">
              <TypeChips
                value={day.am}
                onChange={(v) => patchDay(day.id, { am: v })}
                size="sm"
              />
            </Field>
            <Field label="Après-midi">
              <TypeChips
                value={day.pm}
                onChange={(v) => patchDay(day.id, { pm: v })}
                size="sm"
              />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Températures (°C)">
          <div className="adm-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Minimum">
              <NumberStep value={day.min} onChange={(v) => patchDay(day.id, { min: v })} />
            </Field>
            <Field label="Maximum">
              <NumberStep value={day.max} onChange={(v) => patchDay(day.id, { max: v })} />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Mesures complémentaires">
          <div className="adm-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <Field label="Fiabilité %">
              <NumberStep
                value={day.reliability ?? 0}
                min={0}
                max={100}
                onChange={(v) => patchDay(day.id, { reliability: v })}
              />
            </Field>
            <Field label="Précip. %">
              <NumberStep
                value={day.pop ?? 0}
                min={0}
                max={100}
                onChange={(v) => patchDay(day.id, { pop: v })}
              />
            </Field>
          </div>
          <div className="adm-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Vent (km/h)">
              <NumberStep
                value={day.wind ?? 0}
                min={0}
                max={200}
                onChange={(v) => patchDay(day.id, { wind: v })}
              />
            </Field>
            <Field label="Direction du vent" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="adm-chip-row" style={{ flex: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                {['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'].map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    className="adm-chip"
                    aria-pressed={day.windDir === dir}
                    onClick={() => patchDay(day.id, { windDir: day.windDir === dir ? '' : dir })}
                    style={{ padding: '4px 10px', fontFamily: 'var(--adm-mono, monospace)', fontSize: 12 }}
                  >
                    {dir}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        </FormSection>
      </div>
    </div>
  )
}
