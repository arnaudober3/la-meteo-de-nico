import { HF } from '../theme'

export default function Advice() {
  return (
    <section style={{
      marginTop: 22,
      display: "grid",
      gridTemplateColumns: "auto 1fr",
      gap: 18, alignItems: "start",
      padding: "18px 22px",
      borderRadius: 14,
      background: `linear-gradient(180deg, ${HF.paperDeep}66, ${HF.paperDeep}22)`,
      border: `1px dashed ${HF.hairline}`,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: "50%",
        background: HF.ink, color: HF.paper,
        display: "grid", placeItems: "center",
        fontFamily: "'Instrument Serif', serif", fontStyle: "italic",
        fontSize: 20,
      }}>N</div>
      <div>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 10, letterSpacing: ".18em", textTransform: "uppercase",
          color: HF.inkFaint, marginBottom: 6,
        }}>Note de Nicolas</div>
        <div style={{
          fontFamily: "'Instrument Serif', serif",
          fontSize: 19, lineHeight: 1.35,
          color: HF.ink, letterSpacing: "-.005em",
        }}>
          Prévoyez une veste aujourd'hui — la masse d'air se réchauffe à partir de samedi avec un beau week-end ensoleillé. Méfiance mardi : orages probables en fin de journée.
        </div>
      </div>
    </section>
  )
}
