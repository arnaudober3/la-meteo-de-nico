import Reveal from '../../components/Reveal'
import WeatherIcon from '../WeatherIcon'
import { T } from '../theme'
import { useAdmin } from '../useAdmin'

const SECTION_LABEL_STYLE = {
  fontFamily: T.mono,
  fontSize: 10,
  letterSpacing: '.14em',
  textTransform: 'uppercase',
  color: T.inkFaint,
}

const BUTTON_BASE = {
  appearance: 'none',
  border: 0,
  cursor: 'pointer',
  borderRadius: 10,
  color: T.ink,
  textAlign: 'left',
  font: 'inherit',
  position: 'relative',
  transition: 'background .12s, opacity .8s cubic-bezier(0.2, 0.75, 0.25, 1), transform .8s cubic-bezier(0.2, 0.75, 0.25, 1)',
}

function SelectedBar() {
  return (
    <span
      style={{
        position: 'absolute',
        left: 0,
        top: 8,
        bottom: 8,
        width: 3,
        background: T.accent,
        borderRadius: 2,
      }}
    />
  )
}

export default function DayPicker({ selectedId, onSelect }) {
  const { state } = useAdmin()

  return (
    <aside
      style={{
        background: T.card,
        borderRight: `1px solid ${T.line}`,
        padding: '20px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        overflow: 'auto',
      }}
    >
      <Reveal delaySeconds={0} style={{ ...SECTION_LABEL_STYLE, padding: '0 8px 10px' }}>7 prochains jours</Reveal>

      {state.days.map((d, i) => {
        const sel = d.id === selectedId
        return (
          <Reveal
            as="button"
            key={d.id}
            delaySeconds={(i + 1) * 0.05}
            type="button"
            onClick={() => onSelect(d.id)}
            style={{
              ...BUTTON_BASE,
              display: 'grid',
              gridTemplateColumns: 'auto 1fr auto',
              gap: 12,
              alignItems: 'center',
              padding: '14px 12px',
              background: sel ? T.cardAlt : 'transparent',
            }}
            onMouseEnter={(e) => {
              if (!sel) e.currentTarget.style.background = `${T.cardAlt}80`
            }}
            onMouseLeave={(e) => {
              if (!sel) e.currentTarget.style.background = 'transparent'
            }}
          >
            {sel && <SelectedBar />}
            <WeatherIcon type={d.type} size={28} />
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: 13,
                  lineHeight: 1.1,
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 6,
                }}
              >
                <span>{d.day.charAt(0) + d.day.slice(1).toLowerCase()}.</span>
                <span style={{ color: T.inkFaint, fontFamily: T.mono, fontSize: 11 }}>
                  {String(d.date).padStart(2, '0')}
                </span>
                {i === 0 && (
                  <span
                    style={{
                      alignSelf: 'center',
                      fontSize: 9,
                      padding: '1px 6px',
                      borderRadius: 999,
                      background: T.accent,
                      color: '#fff',
                      letterSpacing: '.06em',
                      textTransform: 'uppercase',
                      fontWeight: 600,
                    }}
                  >
                    auj.
                  </span>
                )}
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: T.inkSoft,
                  marginTop: 2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {d.cond}
              </div>
            </div>
            <div
              style={{
                fontFamily: T.mono,
                fontSize: 12,
                color: T.inkSoft,
                whiteSpace: 'nowrap',
              }}
            >
              {d.min === 0 && d.max === 0
                ? <span style={{ color: T.inkFaint }}>— / —</span>
                : <>
                    <span style={{ color: T.cool }}>{d.min}°</span>
                    <span style={{ color: T.inkFaint }}>/</span>
                    <span style={{ color: T.accent, fontWeight: 600 }}>{d.max}°</span>
                  </>
              }
            </div>
          </Reveal>
        )
      })}

      <Reveal delaySeconds={8 * 0.05} style={{ ...SECTION_LABEL_STYLE, padding: '20px 8px 10px' }}>Autres</Reveal>
      <Reveal
        as="button"
        delaySeconds={9 * 0.05}
        type="button"
        onClick={() => onSelect('__vigilance')}
        style={{
          ...BUTTON_BASE,
          padding: '14px 12px',
          background: selectedId === '__vigilance' ? T.cardAlt : 'transparent',
          fontSize: 13,
          fontWeight: 500,
        }}
        onMouseEnter={(e) => {
          if (selectedId !== '__vigilance') e.currentTarget.style.background = `${T.cardAlt}80`
        }}
        onMouseLeave={(e) => {
          if (selectedId !== '__vigilance') e.currentTarget.style.background = 'transparent'
        }}
      >
        {selectedId === '__vigilance' && <SelectedBar />}
        ⚠️ Vigilances
      </Reveal>
      <Reveal
        as="button"
        delaySeconds={10 * 0.05}
        type="button"
        onClick={() => onSelect('__advice')}
        style={{
          ...BUTTON_BASE,
          padding: '14px 12px',
          background: selectedId === '__advice' ? T.cardAlt : 'transparent',
          fontSize: 13,
          fontWeight: 500,
        }}
        onMouseEnter={(e) => {
          if (selectedId !== '__advice') e.currentTarget.style.background = `${T.cardAlt}80`
        }}
        onMouseLeave={(e) => {
          if (selectedId !== '__advice') e.currentTarget.style.background = 'transparent'
        }}
      >
        {selectedId === '__advice' && <SelectedBar />}
        💬 Note de Nicolas
      </Reveal>

      <Reveal delaySeconds={11 * 0.05} style={{ ...SECTION_LABEL_STYLE, padding: '20px 8px 10px' }}>Suivi</Reveal>
      <Reveal
        as="button"
        delaySeconds={12 * 0.05}
        type="button"
        onClick={() => onSelect('__week')}
        style={{
          ...BUTTON_BASE,
          padding: '14px 12px',
          background: selectedId === '__week' ? T.cardAlt : 'transparent',
          fontSize: 13,
          fontWeight: 500,
        }}
        onMouseEnter={(e) => {
          if (selectedId !== '__week') e.currentTarget.style.background = `${T.cardAlt}80`
        }}
        onMouseLeave={(e) => {
          if (selectedId !== '__week') e.currentTarget.style.background = 'transparent'
        }}
      >
        {selectedId === '__week' && <SelectedBar />}
        Les 7 derniers jours
      </Reveal>
    </aside>
  )
}
