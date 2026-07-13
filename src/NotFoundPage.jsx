import { useNavigate } from 'react-router-dom'
import { HF } from './theme'
import Reveal from './components/Reveal'
import ThemeToggle from './theme/ThemeToggle'

function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <main style={{
      maxWidth: 920,
      margin: "0 auto",
      padding: "32px 24px 80px",
      color: HF.ink,
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
    }}>
      <Reveal as="header" delay={1} style={{
        display: "flex", alignItems: "baseline", justifyContent: "space-between",
        gap: 16,
        marginBottom: 22,
        paddingBottom: 18,
        borderBottom: `1px solid ${HF.hairline}`,
      }}>
        <div>
          <div style={{
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 10,
            letterSpacing: ".22em", textTransform: "uppercase",
            color: HF.inkFaint, marginBottom: 6,
          }}>Bulletin local · Nicolas</div>
          <h1 style={{
            margin: 0,
            fontFamily: "'Newsreader', Georgia, serif",
            fontSize: 36, fontWeight: 400, letterSpacing: "-0.02em",
            color: HF.ink, whiteSpace: "nowrap",
          }}>
            Mulhouse, <span style={{ fontStyle: "italic", color: HF.inkSoft }}>Haut-Rhin</span>
          </h1>
        </div>
        {/* alignItems: baseline pushes the toggle down; align it to the title line. */}
        <div style={{ alignSelf: "center" }}>
          <ThemeToggle />
        </div>
      </Reveal>

      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap: 16,
        padding: "60px 0",
      }}>
        <Reveal delay={1} style={{
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          fontSize: 10,
          letterSpacing: ".22em",
          textTransform: "uppercase",
          color: HF.inkFaint,
        }}>Erreur · 404</Reveal>

        <Reveal as="h2" delay={2} style={{
          margin: 0,
          fontFamily: "'Newsreader', Georgia, serif",
          fontSize: 42, fontWeight: 400, letterSpacing: "-0.02em",
          color: HF.ink,
        }}>
          Page <span style={{ fontStyle: "italic", color: HF.inkSoft }}>introuvable</span>
        </Reveal>

        <Reveal as="p" delay={3} style={{
          margin: 0,
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          fontSize: 12,
          letterSpacing: ".04em",
          color: HF.inkSoft,
          maxWidth: 340,
          lineHeight: 1.7,
        }}>
          Cette page s'est évaporée comme la brume matinale sur le Rhin.
        </Reveal>

        <Reveal delay={4}>
          <button
            onClick={() => navigate('/')}
            style={{
              marginTop: 12,
              padding: "10px 24px",
              background: "transparent",
              border: `1px solid ${HF.hairline}`,
              borderRadius: 2,
              fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
              fontSize: 10,
              letterSpacing: ".18em",
              textTransform: "uppercase",
              color: HF.inkSoft,
              cursor: "pointer",
            }}
            onMouseEnter={e => e.target.style.color = HF.ink}
            onMouseLeave={e => e.target.style.color = HF.inkSoft}
          >
            Retour aux prévisions
          </button>
        </Reveal>
      </div>

      <Reveal as="footer" style={{
        paddingTop: 18,
        borderTop: `1px solid ${HF.hairline}`,
        display: "flex", justifyContent: "space-between",
        fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 10,
        letterSpacing: ".14em", textTransform: "uppercase",
        color: HF.inkFaint,
      }}>
        <span>Source · Météo-France</span>
        <span>La Météo de Nico · 2026</span>
      </Reveal>
    </main>
  )
}

export default NotFoundPage
