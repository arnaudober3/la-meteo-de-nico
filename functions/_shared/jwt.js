// Shared JWT helpers using the Web Crypto API (available in Cloudflare Workers)

function b64uEncode(str) {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

function b64uDecode(str) {
  return atob(str.replace(/-/g, '+').replace(/_/g, '/'))
}

/**
 * Create a signed HS256 JWT.
 * @param {object} payload  – arbitrary claims; `exp` will be set automatically
 * @param {string} secret   – HMAC signing secret (from env)
 * @param {number} ttlSecs  – token lifetime in seconds (default: 7 days)
 */
export async function signJWT(payload, secret, ttlSecs = 60 * 60 * 24 * 7) {
  const now = Math.floor(Date.now() / 1000)
  const fullPayload = { ...payload, iat: now, exp: now + ttlSecs }

  const header  = b64uEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body    = b64uEncode(JSON.stringify(fullPayload))
  const sigInput = `${header}.${body}`

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(sigInput))
  const sigB64u = b64uEncode(String.fromCharCode(...new Uint8Array(sig)))

  return `${sigInput}.${sigB64u}`
}

/**
 * Verify a JWT and return its payload, or null if invalid / expired.
 * @param {string} token
 * @param {string} secret
 */
export async function verifyJWT(token, secret) {
  const parts = token.split('.')
  if (parts.length !== 3) return null

  const [header, body, sigB64u] = parts

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  )

  let sigBytes
  try {
    sigBytes = Uint8Array.from(atob(sigB64u.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
  } catch {
    return null
  }

  const valid = await crypto.subtle.verify(
    'HMAC',
    key,
    sigBytes,
    new TextEncoder().encode(`${header}.${body}`),
  )
  if (!valid) return null

  let payload
  try {
    payload = JSON.parse(b64uDecode(body))
  } catch {
    return null
  }

  if (payload.exp < Math.floor(Date.now() / 1000)) return null

  return payload
}
