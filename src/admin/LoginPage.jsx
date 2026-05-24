import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { T, themeStyle } from './theme'
import { setToken } from './auth'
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
    setError('')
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
      <div className="adm-login-card">
        {/* Header */}
        <div className="adm-login-header">
          <div className="adm-login-eyebrow">Administration</div>
          <h1 className="adm-login-title">
            Météo <span className="adm-login-title-italic">Nicolas</span>
          </h1>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="adm-login-form" noValidate>
          <div className="adm-login-field">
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
          </div>

          <div className="adm-login-field">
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
          </div>

          {error && (
            <p className="adm-login-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="adm-btn primary adm-login-submit"
            disabled={loading || !username || !password}
          >
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  )
}
