import { HF, WEATHER_TINT, tempColor } from '../theme'
import { vig, sortVigilances, LEVEL_META, PHENO_META } from '../vigilance'
import { sunTimes } from '../sun'
import WeatherIcon from './WeatherIcon'
import PhenoGlyph from './PhenoGlyph'
import Reveal from './Reveal'
import CountUp from './CountUp'

function vigWindow(v) {
  if (v.start && v.end) return `${v.start} → ${v.end}`
  if (v.end) return `jusqu'à ${v.end}`
  if (v.start) return `à partir de ${v.start}`
  return ''
}

function formatHeroDate(isoStr) {
  if (!isoStr) return ''
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Paris',
  }).format(new Date(isoStr + 'T12:00:00'))
}

export default function Hero({ day, startDate, vigilances }) {
  const empty = !day.cond
  const vigs = empty ? [] : sortVigilances(vigilances ?? [])
  // Left accent bar takes the color of the highest-priority (first after sort).
  const c = vigs.length ? vig(vigs[0].level) : null
  const sun = sunTimes(startDate)

  return (
    <Reveal as="section" delay={2} className="smn-hero" style={{
      position: "relative",
      background: HF.card,
      border: `1px solid ${HF.hairline}`,
      borderRadius: 18,
      padding: "28px 30px",
      boxShadow: "0 1px 0 var(--c-card-hi) inset, 0 1px 2px rgba(31,26,19,.04), 0 12px 30px -18px rgba(31,26,19,.18)",
      overflow: "hidden",
    }}>
      {(shown) => (
      <>
      <div aria-hidden className="sky" style={{
        position: "absolute", inset: "-30%", pointerEvents: "none", zIndex: 0,
        background: `radial-gradient(420px 240px at 22% 20%, rgba(75,109,156,.16), transparent 70%), radial-gradient(460px 260px at 78% 30%, rgba(195,74,42,.1), transparent 72%), radial-gradient(520px 300px at 60% 90%, var(--c-hero-glow), transparent 70%)`,
      }} />

      {c && (
        <div aria-hidden style={{
          position: "absolute", left: 0, top: 0, bottom: 0, width: 7,
          background: c.dot,
        }} />
      )}

      <div style={{ position: "relative", zIndex: 1 }}>
      {vigs.length > 0 && (
        <div className="smn-hero-vigilances" style={{
          display: "flex", flexDirection: "column", alignItems: "flex-start",
          gap: 8, marginBottom: 19,
        }}>
          {vigs.map((v, i) => {
            const vc = vig(v.level)
            if (!vc) return null
            return (
              <div key={i} className="smn-hero-vigilance" style={{
                position: "relative",
                display: "inline-flex", flexDirection: "column", gap: 6, lineHeight: 1,
                padding: "8px 12px 8px 9px", borderRadius: 14,
                background: vc.wash, border: `1px solid ${vc.edge}`, color: vc.ink,
                fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", fontWeight: 600,
              }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
                  <PhenoGlyph k={v.pheno} size={16} color={vc.dot} />
                  <span>Vigilance {LEVEL_META[v.level].label} · {PHENO_META[v.pheno]?.short}</span>
                </span>
                {vigWindow(v) && (
                  <span style={{ opacity: .7, letterSpacing: ".08em", marginLeft: 25 }}>{vigWindow(v)}</span>
                )}
              </div>
            )
          })}
        </div>
      )}

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 24, alignItems: "start" }}>
        <div>
          <div className="smn-hero-eyebrow" style={{
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
            fontSize: 11, letterSpacing: ".18em", textTransform: "uppercase",
            color: HF.inkFaint, marginBottom: 12,
          }}>
            <span>Aujourd'hui</span>
            <span className="smn-hero-eyebrow-sep"> · </span>
            <span>{formatHeroDate(startDate)}</span>
          </div>

          {empty ? (
            <div style={{ paddingTop: 8, paddingBottom: 4 }}>
              <div style={{
                fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                fontSize: 11, letterSpacing: ".18em", textTransform: "uppercase",
                color: HF.inkFaint,
              }}>
                Prévision à venir
              </div>
            </div>
          ) : (
            <>
              <div className="smn-hero-headline" style={{
                fontFamily: "'Newsreader', Georgia, serif",
                fontSize: 72, lineHeight: .92, fontWeight: 400,
                letterSpacing: "-0.02em", color: HF.ink, marginBottom: 4,
              }}>
                {day.cond}
              </div>

              <div style={{
                display: "inline-grid",
                gridTemplateColumns: "auto 1px auto",
                columnGap: 20, rowGap: 8,
                marginTop: 12, whiteSpace: "nowrap",
              }}>
                {/* Libellé MIN */}
                <span style={{
                  gridColumn: 1, gridRow: 1, alignSelf: "start", justifySelf: "center",
                  fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 10, fontWeight: 600,
                  letterSpacing: ".18em", textTransform: "uppercase",
                  color: tempColor(day.min),
                  display: "inline-flex", alignItems: "center", gap: 6,
                }}><span aria-hidden style={{ fontSize: 12, lineHeight: 1 }}>▼</span> Minimale</span>

                {/* Libellé MAX */}
                <span style={{
                  gridColumn: 3, gridRow: 1, alignSelf: "start", justifySelf: "center",
                  fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 10, fontWeight: 600,
                  letterSpacing: ".18em", textTransform: "uppercase",
                  color: tempColor(day.max),
                  display: "inline-flex", alignItems: "center", gap: 6,
                }}><span aria-hidden style={{ fontSize: 12, lineHeight: 1 }}>▲</span> Maximale</span>

                {/* Séparateur sur les deux lignes */}
                <span aria-hidden style={{ gridColumn: 2, gridRow: "1 / 3", width: 1, background: HF.hairline }} />

                {/* Nombre MIN */}
                <span className="smn-hero-min" style={{
                  gridColumn: 1, gridRow: 2, alignSelf: "baseline", justifySelf: "center",
                  fontFamily: "'Newsreader', Georgia, serif",
                  fontStyle: "italic", fontSize: 44, lineHeight: 1,
                  color: tempColor(day.min), letterSpacing: "-0.03em",
                }}><CountUp to={day.min} suffix="°" active={shown} /></span>

                {/* Nombre MAX */}
                <span className="smn-hero-max" style={{
                  gridColumn: 3, gridRow: 2, alignSelf: "baseline", justifySelf: "center",
                  fontFamily: "'Newsreader', Georgia, serif",
                  fontStyle: "italic", fontSize: 68, lineHeight: 1,
                  color: tempColor(day.max), letterSpacing: "-0.03em",
                }}><CountUp to={day.max} suffix="°" active={shown} /></span>
              </div>
            </>
          )}
        </div>

        <div className="smn-hero-icon" style={{
          width: 110, height: 110, borderRadius: "50%",
          background: empty
            ? HF.paperDeep
            : `radial-gradient(circle at 35% 30%, ${WEATHER_TINT[day.type]} 0%, ${WEATHER_TINT[day.type]}00 70%)`,
          display: "grid", placeItems: "center",
          marginTop: 6,
        }}>
          {empty
            ? <svg width={86} height={86} viewBox="0 0 40 40" fill="none">
                <path
                  d="M 8 27 Q 5 27 5 23 Q 5 17 9 15 Q 10 10 16 10 Q 20 7 24 10 Q 30 10 31 15 Q 35 17 35 23 Q 35 27 32 27 Z"
                  stroke={HF.inkFaint}
                  strokeWidth={1.4}
                  strokeDasharray="3 2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            : <WeatherIcon type={day.type} size={86} />
          }
        </div>
      </div>

      {!empty && (
        <>
          <div style={{ position: "relative", marginTop: 22 }}>
            <div style={{
              display: "flex", justifyContent: "space-between",
              fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 10, fontWeight: 600,
              letterSpacing: ".12em", marginBottom: 8,
              textTransform: "uppercase", whiteSpace: "nowrap", gap: 12,
            }}>
              <span style={{ color: tempColor(day.min) }}>▼ Min {day.min}° · matin</span>
              <span style={{ color: tempColor(day.max) }}>après-midi · Max {day.max}° ▲</span>
            </div>
            <div style={{
              height: 8, borderRadius: 999, position: "relative",
              background: `linear-gradient(to right, ${tempColor(day.min)}, ${tempColor((day.min + day.max) / 2)}, ${tempColor(day.max)})`,
            }}>
              <div className="dot" style={{
                position: "absolute", left: 0, top: -3, width: 14, height: 14, borderRadius: "50%",
                background: "#fff", border: `2px solid ${tempColor(day.min)}`,
              }} />
              <div className="dot" style={{
                position: "absolute", right: 0, top: -3, width: 14, height: 14, borderRadius: "50%",
                background: "#fff", border: `2px solid ${tempColor(day.max)}`,
              }} />
            </div>
          </div>

          <div className="smn-hero-split" style={{
            marginTop: 22,
            display: "grid",
            gridTemplateColumns: "1fr 1px 1fr",
          }}>
            {[
              { lbl: "Matin",      type: day.am, sub: "06:00 — 12:00", sunLbl: "Lever",   sunTime: sun?.sunrise },
              null,
              { lbl: "Après-midi", type: day.pm, sub: "12:00 — 19:00", sunLbl: "Coucher", sunTime: sun?.sunset },
            ].map((p, i) => {
              if (!p) return <div key={i} className="smn-hero-split-divider" style={{ background: HF.hairline, alignSelf: "stretch" }} />
              return (
                <div key={i} className="smn-hero-split-cell" style={{ display: "flex", alignItems: "center", gap: 16, padding: "0 18px" }}>
                  <WeatherIcon type={p.type} size={38} />
                  <div>
                    <div style={{
                      fontFamily: "'Newsreader', Georgia, serif",
                      fontSize: 22, color: HF.ink, lineHeight: 1,
                    }}>{p.lbl}</div>
                    <div style={{
                      fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 11,
                      color: HF.inkFaint, marginTop: 6, letterSpacing: ".05em",
                    }}>{p.sub}</div>
                  </div>
                  {p.sunTime && (
                    <div style={{ marginLeft: "auto", textAlign: "right" }}>
                      <div style={{
                        fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 10,
                        letterSpacing: ".14em", textTransform: "uppercase", color: HF.inkFaint,
                      }}>{p.sunLbl}</div>
                      <div style={{
                        fontFamily: "'Newsreader', Georgia, serif", fontStyle: "italic",
                        fontSize: 22, color: HF.ink, lineHeight: 1, marginTop: 5,
                      }}>{p.sunTime}</div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="smn-hero-stats" style={{
            marginTop: 18,
            paddingTop: 16,
            borderTop: `1px solid ${HF.hairline}`,
            display: "flex", gap: 28, flexWrap: "wrap",
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 11,
            color: HF.inkSoft, letterSpacing: ".04em",
          }}>
            {day.reliability != null && (
              <span>
                <span style={{ color: HF.inkFaint }}>Fiabilité</span>
                {'  '}
                <span style={{
                  color: day.reliability >= 80 ? '#4a9e6b'
                       : day.reliability >= 60 ? '#c48a2a'
                       : '#c0442a',
                }}><CountUp to={day.reliability} suffix="%" active={shown} /></span>
              </span>
            )}
            <span><span style={{ color: HF.inkFaint }}>Précipitations</span>  <CountUp to={day.pop} suffix="%" active={shown} /></span>
            <span><span style={{ color: HF.inkFaint }}>Vent</span>  <CountUp to={day.wind} suffix=" km/h" active={shown} />{day.windDir ? ` ${day.windDir}` : ''}</span>
          </div>
        </>
      )}
      </div>
      </>
      )}
    </Reveal>
  )
}
