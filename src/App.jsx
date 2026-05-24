import { Link } from 'react-router-dom'
import { HF, HIFI_WEEK } from './theme'
import Hero from './components/Hero'
import RangeList from './components/RangeList'
import Advice from './components/Advice'

function App() {
  const today = HIFI_WEEK[0]
  const rest = HIFI_WEEK.slice(1)

  return (
    <main className="smn-main" style={{
      maxWidth: 920,
      margin: "0 auto",
      padding: "32px 24px 80px",
      color: HF.ink,
    }}>
      <header className="smn-header" style={{
        display: "flex", alignItems: "baseline", justifyContent: "space-between",
        gap: 16,
        marginBottom: 22,
        paddingBottom: 18,
        borderBottom: `1px solid ${HF.hairline}`,
      }}>
        <div>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
            letterSpacing: ".22em", textTransform: "uppercase",
            color: HF.inkFaint, marginBottom: 6,
          }}>Bulletin local · Nicolas</div>
          <h1 className="smn-header-title" style={{
            margin: 0,
            fontFamily: "'Instrument Serif', serif",
            fontSize: 36, fontWeight: 400, letterSpacing: "-0.02em",
            color: HF.ink, whiteSpace: "nowrap",
          }}>
            Mulhouse, <span style={{ fontStyle: "italic", color: HF.inkSoft }}>Haut-Rhin</span>
          </h1>
        </div>
        <div className="smn-header-meta" style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
          letterSpacing: ".06em", color: HF.inkSoft, textAlign: "right",
        }}>
          <div>15 · 05 · 2026</div>
          <div style={{ color: HF.inkFaint, marginTop: 4 }}>mis à jour à 07:42</div>
        </div>
      </header>

      <Hero day={today} />
      <RangeList days={rest} />
      <Advice />

      <footer style={{
        marginTop: 40,
        paddingTop: 18,
        borderTop: `1px solid ${HF.hairline}`,
        display: "flex", justifyContent: "space-between",
        fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
        letterSpacing: ".14em", textTransform: "uppercase",
        color: HF.inkFaint,
      }}>
        <span>Source · Météo-France</span>
        <span>
          Site Météo Nicolas · 2026 ·{' '}
          <Link to="/admin" style={{ color: 'inherit', textDecoration: 'underline' }}>
            Admin
          </Link>
        </span>
      </footer>
    </main>
  )
}

export default App
