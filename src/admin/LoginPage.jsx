import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { themeStyle } from './theme'
import { setToken } from './auth'
import Reveal from '../components/Reveal'
import ThemeToggle from '../theme/ThemeToggle'
import './LoginPage.css'

export default function LoginPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  async function hashPassword(raw) {
    const encoded = new TextEncoder().encode(raw)
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded)
    return Array.from(new Uint8Array(hashBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    // Intentionally NOT clearing the error here. The banner reveals once on its
    // first appearance; keeping it mounted across consecutive failed logins
    // swaps the text in place (no disappear, no replayed entrance animation).
    // A successful login navigates off this page, which is what removes it.
    setLoading(true)

    try {
      const passwordHash = await hashPassword(password)
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password: passwordHash }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Erreur de connexion')
        return
      }

      setToken(data.token)
      navigate('/admin', { replace: true })
    } catch {
      setError('Impossible de contacter le serveur')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="adm-login-root" style={themeStyle}>
      {/* Pinned top-right, matching the public site header's toggle placement. */}
      <div className="adm-login-toggle">
        <ThemeToggle />
      </div>
      <Reveal className="adm-login-card">
        {/* Header */}
        <Reveal className="adm-login-header" delay={1}>
          <div className="adm-login-eyebrow">Administration</div>
          <h1 className="adm-login-title">
            Météo <span className="adm-login-title-italic">Nicolas</span>
          </h1>
        </Reveal>

        {/* Form */}
        <form onSubmit={handleSubmit} className="adm-login-form" noValidate>
          <Reveal className="adm-login-field" delay={2}>
            <label className="adm-label" htmlFor="adm-username">
              Identifiant
            </label>
            <input
              id="adm-username"
              className="adm-input"
              type="text"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={e => setUsername(e.target.value)}
              disabled={loading}
              required
            />
          </Reveal>

          <Reveal className="adm-login-field" delay={3}>
            <label className="adm-label" htmlFor="adm-password">
              Mot de passe
            </label>
            <input
              id="adm-password"
              className="adm-input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </Reveal>

          {/* Revealed once on first appearance. Because the error is never
              cleared on submit (see handleSubmit), a repeated failure keeps this
              same element mounted and just updates its text — it does not
              re-reveal. */}
          {error && (
            <Reveal className="adm-login-error" role="alert">
              {error}
            </Reveal>
          )}

          <Reveal as="button"
            delay={4}
            type="submit"
            className="adm-btn primary adm-login-submit"
            disabled={loading || !username || !password}
          >
            {loading ? 'Connexion…' : 'Se connecter'}
          </Reveal>
        </form>
      </Reveal>
    </div>
  )
}