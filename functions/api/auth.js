import { signJWT } from '../_shared/jwt.js'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS })
}

export async function onRequestPost({ request, env }) {
  // --- validate env secrets are configured ---
  if (!env.ADMIN_USER || !env.ADMIN_PASSWORD || !env.JWT_SECRET) {
    return json({ error: 'Server misconfiguration' }, 500)
  }

  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Invalid request body' }, 400)
  }

  const { username, password } = body ?? {}

  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    username !== env.ADMIN_USER ||
    password !== env.ADMIN_PASSWORD
  ) {
    // Uniform response to avoid user-enumeration
    return json({ error: 'Identifiants incorrects' }, 401)
  }

  const token = await signJWT({ sub: username }, env.JWT_SECRET)
  return json({ token }, 200)
}

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}
