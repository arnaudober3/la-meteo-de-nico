import { HF, tempColor } from '../theme'
import WeatherIcon from './WeatherIcon'
import Reveal from './Reveal'
import CountUp from './CountUp'

const FR_MONTHS = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC']

function monthLabel(startDate, index) {
  if (!startDate) return ''
  const d = new Date(startDate + 'T12:00:00')
  d.setDate(d.getDate() + index + 1) // +1 because RangeList receives days starting from day 1
  return FR_MONTHS[d.getMonth()]
}

export default function RangeList({ days, startDate }) {
  // Build temperature scale only from days that have actual forecast data
  const filledDays = days.filter(d => d.cond)
  const weekMin = filledDays.length ? Math.min(...filledDays.map(d => d.min)) - 1 : 0
  const weekMax = filledDays.length ? Math.max(...filledDays.map(d => d.max)) + 1 : 20
  const span = weekMax - weekMin || 1

  const ticks = []
  const first = Math.ceil(weekMin / 5) * 5
  for (let v = first; v <= weekMax; v += 5) ticks.push(v)

  return (
    <section style={{ marginTop: 26 }}>
      <Reveal as="header" delay={3} style={{
        display: "flex", alignItems: "baseline", justifyContent: "space-between",
        marginBottom: 18,
      }}>
        <h2 style={{
          margin: 0,
          fontFamily: "'Newsreader', Georgia, serif",
          fontSize: 28, fontWeight: 400, letterSpacing: "-0.01em", color: HF.ink,
        }}>Les 6 jours suivants</h2>
        {filledDays.length > 0 && (
          <span style={{
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 11,
            letterSpacing: ".14em", textTransform: "uppercase", color: HF.inkFaint,
          }}>
            {weekMin}° → {weekMax}°
          </span>
        )}
      </Reveal>

      <div style={{
        position: "relative",
        background: HF.card,
        border: `1px solid ${HF.hairline}`,
        borderRadius: 18,
        overflow: "hidden",
      }}>
        <div className="smn-range-row smn-range-head" style={{
          display: "grid",
          gridTemplateColumns: "120px 36px 130px 1fr 76px",
          alignItems: "center",
          padding: "12px 20px",
          borderBottom: `1px solid ${HF.hairline}`,
          background: HF.paperDeep + "55",
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 10,
          letterSpacing: ".14em", textTransform: "uppercase", color: HF.inkFaint,
        }}>
          <span>Jour</span>
          <span></span>
          <span className="smn-range-condition">Conditions</span>
          <div style={{ position: "relative", height: 14 }}>
            {ticks.map((v) => {
              const left = ((v - weekMin) / span) * 100
              return (
                <span key={v} style={{
                  position: "absolute", left: `${left}%`, transform: "translateX(-50%)",
                  color: HF.inkFaint,
                }}>{v}°</span>
              )
            })}
          </div>
          <span style={{ textAlign: "right" }}>min / max</span>
        </div>

        {days.map((d, i) => {
          const empty = !d.cond
          const left  = empty ? 0 : ((d.min - weekMin) / span) * 100
          const width = empty ? 0 : ((d.max - d.min) / span) * 100

          return (
            <Reveal key={i} delaySeconds={Number((i * 0.05).toFixed(2))} className="smn-range-row" style={{
              display: "grid",
              gridTemplateColumns: "120px 36px 130px 1fr 76px",
              alignItems: "center",
              padding: "12px 20px",
              borderBottom: i === days.length - 1 ? "none" : `1px solid ${HF.hairline}`,
              // Empty rows keep their dimmed look; the reveal fade drives opacity
              // for filled rows, so only pin opacity when the row is empty.
              ...(empty ? { opacity: 0.45 } : null),
            }}>
              {(shown) => (
              <>
              <div>
                <div style={{
                  fontFamily: "'Newsreader', Georgia, serif",
                  fontSize: 22, color: HF.ink, lineHeight: 1,
                  fontStyle: "italic",
                }}>{d.day.charAt(0) + d.day.slice(1).toLowerCase()}.</div>
                <div style={{
                  fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 11,
                  color: HF.inkFaint, marginTop: 4, letterSpacing: ".06em",
                }}>{String(d.date).padStart(2, "0")} {monthLabel(startDate, i)}</div>
                {d.reliability != null && (
                  <div className="smn-range-rel-mobile" style={{
                    fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 10,
                    letterSpacing: ".08em", marginTop: 5,
                    color: d.reliability >= 80 ? '#4a9e6b'
                         : d.reliability >= 60 ? '#c48a2a'
                         : '#c0442a',
                  }}>{d.reliability}%</div>
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "center", opacity: empty ? 0 : 1 }}>
                <WeatherIcon type={d.type} size={28} />
              </div>

              <div className="smn-range-condition">
                {empty ? (
                  <div style={{
                    fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                    fontSize: 12, color: HF.inkFaint, letterSpacing: ".08em",
                  }}>—</div>
                ) : (
                  <>
                    <div style={{
                      fontFamily: "'Newsreader', Georgia, serif",
                      fontSize: 18, color: HF.ink, lineHeight: 1.2,
                    }}>{d.cond}</div>
                    {d.reliability != null && (
                      <div style={{
                        fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 10,
                        letterSpacing: ".1em", marginTop: 4,
                        color: d.reliability >= 80 ? '#4a9e6b'
                             : d.reliability >= 60 ? '#c48a2a'
                             : '#c0442a',
                      }}>{d.reliability}% fiable</div>
                    )}
                  </>
                )}
              </div>

              <div style={{ position: "relative", height: 10, marginRight: 12 }}>
                <div style={{
                  position: "absolute", inset: "4px 0",
                  borderRadius: 999, background: "rgba(31,26,19,.06)",
                }} />
                {!empty && ticks.map((v) => {
                  const x = ((v - weekMin) / span) * 100
                  return (
                    <div key={v} style={{
                      position: "absolute", left: `${x}%`, top: 0, bottom: 0,
                      width: 1, background: HF.hairline,
                    }} />
                  )
                })}
                {!empty && (
                  <div className="bar-fill" style={{
                    position: "absolute", top: 0, bottom: 0,
                    left: `${left}%`, width: `${width}%`,
                    background: `linear-gradient(to right, ${tempColor(d.min)}, ${tempColor(d.max)})`,
                    borderRadius: 999,
                    boxShadow: "0 1px 0 rgba(255,255,255,.7) inset",
                  }} />
                )}
              </div>

              <div style={{
                display: "flex", justifyContent: "flex-end", gap: 6,
                fontFamily: "'Newsreader', Georgia, serif", fontStyle: "italic",
                fontSize: 19, lineHeight: 1,
              }}>
                {empty ? (
                  <span style={{ color: HF.inkFaint, fontSize: 14 }}>—</span>
                ) : (
                  <>
                    <span style={{ color: tempColor(d.min), opacity: .9 }}><CountUp to={d.min} suffix="°" active={shown} style={{paddingRight: '1px'}}/></span>
                    <span style={{ color: HF.inkFaint }}>/</span>
                    <span style={{ color: tempColor(d.max) }}><CountUp to={d.max} suffix="°" active={shown} /></span>
                  </>
                )}
              </div>
              </>
              )}
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
