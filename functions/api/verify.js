import { verifyJWT } from '../_shared/jwt.js'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS })
}

export async function onRequestPost({ request, env }) {
  if (!env.JWT_SECRET) {
    return json({ error: 'Server misconfiguration' }, 500)
  }

  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Invalid request body' }, 400)
  }

  const { token } = body ?? {}

  if (typeof token !== 'string') {
    return json({ error: 'Token manquant' }, 401)
  }

  const payload = await verifyJWT(token, env.JWT_SECRET)
  if (!payload) {
    return json({ error: 'Token invalide ou expiré' }, 401)
  }

  return json({ ok: true }, 200)
}

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}
