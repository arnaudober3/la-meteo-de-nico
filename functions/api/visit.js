import { parisToday } from '../_shared/dates.js'

// Compte une ouverture du site public. Rien n'est lu ni conservé du visiteur :
// ni IP, ni cookie, ni identifiant.
export async function onRequestPost({ env }) {
  if (!env.DB) return new Response(null, { status: 500 })

  await env.DB
    .prepare(
      `INSERT INTO daily_stats (day, visits) VALUES (?, 1)
       ON CONFLICT(day) DO UPDATE SET visits = visits + 1`,
    )
    .bind(parisToday())
    .run()

  return new Response(null, { status: 204 })
}
