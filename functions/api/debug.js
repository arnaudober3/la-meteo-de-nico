// TEMPORARY — delete this file after diagnosing the env var issue
export async function onRequestGet({ env }) {
  return new Response(
    JSON.stringify({
      ADMIN_USER:     !!env.ADMIN_USER,
      ADMIN_PASSWORD: !!env.ADMIN_PASSWORD,
      JWT_SECRET:     !!env.JWT_SECRET,
      allKeys: Object.keys(env),
    }),
    { headers: { 'Content-Type': 'application/json' } },
  )
}
