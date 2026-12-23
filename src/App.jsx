import { useEffect, useState } from 'react'
import { HF } from './theme'
import { normalizeVigilances } from './vigilance'
import { checkAuth } from './admin/auth'
import Hero from './components/Hero'
import RangeList from './components/RangeList'
import Advice from './components/Advice'
import Reveal from './components/Reveal'
import ThemeToggle from './theme/ThemeToggle'

function formatDate(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d} · ${m} · ${y}`
}

function App() {
  const [forecast, setForecast] = useState(null)
  const [status, setStatus] = useState('loading') // 'loading' | 'empty' | 'ready' | 'error'
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    let cancelled = false
    checkAuth().then((valid) => {
      if (cancelled) return
      setIsAdmin(valid)
      // Nicolas ne compte pas dans ses propres lecteurs.
      if (!valid) fetch('/api/visit', { method: 'POST' }).catch(() => {})
    })
    fetch('/api/forecast')
      .then(async (res) => {
        if (res.status === 404) return { empty: true }
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        if (cancelled) return
        if (data.empty) {
          setStatus('empty')
        } else {
          setForecast(data)
          setStatus('ready')
        }
      })
      .catch(() => { if (!cancelled) setStatus('error') })
    return () => { cancelled = true }
  }, [])

  function todayOffset(startDate) {
    if (!startDate) return 0
    const start = new Date(startDate + 'T12:00:00')
    const now = new Date(new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(new Date()) + 'T12:00:00')
    return Math.round((now - start) / 86_400_000)
  }

  function addDays(isoStr, n) {
    const d = new Date(isoStr + 'T12:00:00')
    d.setDate(d.getDate() + n)
    return d.toISOString().slice(0, 10)
  }

  const offset = todayOffset(forecast?.startDate)
  const days = forecast?.days ?? []
  const today = days[offset] ?? null
  const rest = days.slice(offset + 1)
  // Shift startDate to today so Hero/RangeList compute months from the right anchor
  const effectiveStartDate = forecast?.startDate ? addDays(forecast.startDate, offset) : null

  return (
    <main className="smn-main" style={{
      maxWidth: 920,
      margin: "0 auto",
      padding: "32px 24px 80px",
      color: HF.ink,
    }}>
      <Reveal as="header" delay={1} className="smn-header" style={{
        display: "flex", alignItems: "baseline", justifyContent: "space-between",
        gap: 16,
        marginBottom: 22,
        paddingBottom: 18,
        borderBottom: `1px solid ${HF.hairline}`,
      }}>
        <div>
          {isAdmin ? (
            <a
              href="/admin"
              style={{
                display: 'inline-block',
                fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 10,
                letterSpacing: ".22em", textTransform: "uppercase",
                color: HF.inkFaint, marginBottom: 6,
                textDecoration: 'underline', textUnderlineOffset: 3,
              }}
              onMouseEnter={e => e.currentTarget.style.color = HF.ink}
              onMouseLeave={e => e.currentTarget.style.color = HF.inkFaint}
            >
              Admin →
            </a>
          ) : (
            <div style={{
              fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 10,
              letterSpacing: ".22em", textTransform: "uppercase",
              color: HF.inkFaint, marginBottom: 6,
            }}>Bulletin local · Nicolas</div>
          )}
          <h1 className="smn-header-title" style={{
            margin: 0,
            fontFamily: "'Newsreader', Georgia, serif",
            fontSize: 36, fontWeight: 400, letterSpacing: "-0.02em",
            color: HF.ink, whiteSpace: "nowrap",
          }}>
            {forecast?.city ?? 'Mulhouse'},{' '}
            <span style={{ fontStyle: "italic", color: HF.inkSoft }}>
              {forecast?.region ?? 'Haut-Rhin'}
            </span>
          </h1>
        </div>
        <div style={{
          display: "flex", alignItems: "center", gap: 14,
        }}>
          <div className="smn-header-meta" style={{
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 11,
            letterSpacing: ".06em", color: HF.inkSoft, textAlign: "right",
          }}>
            <div>{formatDate(forecast?.startDate)}</div>
            <div style={{ color: HF.inkFaint, marginTop: 4 }}>
              {forecast ? `mis à jour à ${forecast.lastUpdate}` : '…'}
            </div>
          </div>
          <ThemeToggle />
        </div>
      </Reveal>

      {status === 'error' ? (
        <Reveal style={{
          padding: "60px 24px",
          textAlign: "center",
          fontFamily: "'Newsreader', Georgia, serif",
          fontSize: 20, color: HF.inkSoft,
        }}>
          Impossible de charger les prévisions.
        </Reveal>
      ) : status === 'empty' ? (
        <Reveal style={{
          padding: "60px 24px",
          textAlign: "center",
          fontFamily: "'Newsreader', Georgia, serif",
          fontSize: 22, color: HF.inkSoft,
        }}>
          Pas encore de bulletin.
          <div style={{
            marginTop: 10,
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 11,
            letterSpacing: ".18em", textTransform: "uppercase",
            color: HF.inkFaint,
          }}>
            Revenez bientôt
          </div>
        </Reveal>
      ) : status === 'loading' ? (
        <Reveal style={{
          padding: "60px 24px",
          textAlign: "center",
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 11,
          letterSpacing: ".18em", textTransform: "uppercase",
          color: HF.inkFaint,
        }}>
          Chargement…
        </Reveal>
      ) : !today ? (
        <Reveal style={{
          padding: "60px 24px",
          textAlign: "center",
          fontFamily: "'Newsreader', Georgia, serif",
          fontSize: 22, color: HF.inkSoft,
        }}>
          Pas de bulletin pour aujourd'hui.
          <div style={{
            marginTop: 10,
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 11,
            letterSpacing: ".18em", textTransform: "uppercase",
            color: HF.inkFaint,
          }}>
            Revenez bientôt
          </div>
        </Reveal>
      ) : (
        <>
          <Hero day={today} startDate={effectiveStartDate} vigilances={normalizeVigilances(forecast)} />
          <RangeList days={rest} startDate={effectiveStartDate} />
          <Advice text={forecast.advice} />
        </>
      )}

      <Reveal as="footer" style={{
        marginTop: 40,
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

export default App
