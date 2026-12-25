const TOKEN_KEY = 'adm_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

/**
 * Validate the stored token against the server.
 * Returns true if valid, false otherwise.
 */
export async function checkAuth() {
  const token = getToken()
  if (!token) return false

  try {
    const res = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
    return res.ok
  } catch {
    return false
  }
}

/** Le serveur a refusé le jeton : il faut se reconnecter. */
export class SessionExpiredError extends Error {
  constructor() {
    super('Session expirée')
  }
}
