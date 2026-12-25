import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../sky/sky.css'
import './styles.css'
import { setToken } from './auth'

async function hashPassword(raw) {
  const encoded = new TextEncoder().encode(raw)
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded)
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    // L'erreur précédente reste affichée pendant l'essai : son texte est remplacé
    // sur place, sans disparaître ni faire bouger le formulaire.
    setLoading(true)
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password: await hashPassword(password) }),
      })
      if (!res.ok) {
        setError(res.status === 401 ? 'Identifiant ou mot de passe incorrect.' : 'Connexion impossible. Réessayez plus tard.')
        return
      }
      const { token } = await res.json()
      setToken(token)
      navigate('/admin', { replace: true })
    } catch {
      setError('Connexion impossible. Vérifiez votre réseau, puis réessayez.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="adm">
      <form className="adm-login" onSubmit={handleSubmit} noValidate>
        <h1>La Météo de Nico</h1>
        <label>
          Identifiant
          <input
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
            required
          />
        </label>
        <label>
          Mot de passe
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            required
          />
        </label>
        {error && (
          <div role="alert" className="adm-login-error">{error}</div>
        )}
        <button type="submit" className="adm-btn is-primary" disabled={loading || !username || !password}>
          {loading ? <><i className="adm-spinner" />Connexion</> : 'Se connecter'}
        </button>
      </form>
    </div>
  )
}
