import WeatherIcon from '../WeatherIcon'
import { T, TYPE_LABEL } from '../theme'
import { useAdmin } from '../useAdmin'
import Field from './Field'
import FormSection from './FormSection'
import NumberStep from './NumberStep'
import TypeChips from './TypeChips'

export default function DayEditor({ day }) {
  const { patchDay } = useAdmin()
  const dayLabel = day.day.charAt(0) + day.day.slice(1).toLowerCase()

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
            {dayLabel}. {String(day.date).padStart(2, '0')} mai
          </h2>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <FormSection title="Identifiants">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Jour (3 lettres)">
              <input
                className="ad-input"
                value={day.day}
                maxLength={3}
                onChange={(e) => patchDay(day.id, { day: e.target.value.toUpperCase() })}
              />
            </Field>
            <Field label="Date">
              <NumberStep
                value={day.date}
                min={1}
                max={31}
                onChange={(v) => patchDay(day.id, { date: v })}
              />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Météo">
          <Field label="Condition" style={{ marginBottom: 14 }}>
            <input
              className="ad-input"
              value={day.cond}
              onChange={(e) => patchDay(day.id, { cond: e.target.value })}
            />
          </Field>
          <Field label="Type" style={{ marginBottom: 14 }}>
            <TypeChips
              value={day.type}
              onChange={(v) => patchDay(day.id, { type: v, cond: TYPE_LABEL[v] })}
            />
          </Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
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
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Minimum">
              <NumberStep value={day.min} onChange={(v) => patchDay(day.id, { min: v })} />
            </Field>
            <Field label="Maximum">
              <NumberStep value={day.max} onChange={(v) => patchDay(day.id, { max: v })} />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Mesures complémentaires">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            <Field label="Vent (km/h)">
              <NumberStep
                value={day.wind ?? 0}
                min={0}
                max={200}
                onChange={(v) => patchDay(day.id, { wind: v })}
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
            <Field label="Fiabilité %">
              <NumberStep
                value={day.reliability ?? 80}
                min={0}
                max={100}
                onChange={(v) => patchDay(day.id, { reliability: v })}
              />
            </Field>
          </div>
        </FormSection>
      </div>
    </div>
  )
}
