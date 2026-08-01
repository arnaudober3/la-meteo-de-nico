import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// Le dev (wrangler.dev.jsonc, lu par @cloudflare/vite-plugin) et la production
// (wrangler.toml, lu par Cloudflare Pages) déclarent deux fois la même base D1.
// Une divergence ferait travailler le dev sur une autre base locale que celle
// alimentée par `wrangler d1 migrations apply --local`, sans aucun message
// d'erreur. Ce test verrouille les valeurs qui doivent rester identiques.

const root = process.cwd()
const devConfigSource = readFileSync(join(root, 'wrangler.dev.jsonc'), 'utf8')
const prodConfigSource = readFileSync(join(root, 'wrangler.toml'), 'utf8')

/** JSONC minimal : retire les commentaires ligne avant le parse. */
const devConfig = JSON.parse(devConfigSource.replace(/^\s*\/\/.*$/gm, ''))

describe('cohérence wrangler.dev.jsonc / wrangler.toml', () => {
  it('cible la même base D1 que la production', () => {
    const prodDatabaseId = prodConfigSource.match(/database_id\s*=\s*"([^"]+)"/)?.[1]
    const prodDatabaseName = prodConfigSource.match(/database_name\s*=\s*"([^"]+)"/)?.[1]

    expect(prodDatabaseId).toBeTruthy()
    expect(devConfig.d1_databases).toHaveLength(1)
    expect(devConfig.d1_databases[0].database_id).toBe(prodDatabaseId)
    expect(devConfig.d1_databases[0].database_name).toBe(prodDatabaseName)
    expect(devConfig.d1_databases[0].binding).toBe('DB')
  })

  it("expose le binding ASSETS dont l'adaptateur de dev a besoin", () => {
    // Sans ce binding, dev/pages-functions-worker.js ne peut plus servir le
    // front et lève une erreur à la première requête.
    expect(devConfig.assets?.binding).toBe('ASSETS')
  })

  it('reproduit le fallback SPA que public/_redirects assure en production', () => {
    const redirects = readFileSync(join(root, 'public/_redirects'), 'utf8')
    expect(redirects).toMatch(/^\/\*\s+\/index\.html\s+200$/m)
    expect(devConfig.assets?.not_found_handling).toBe('single-page-application')
  })

  it("pointe sur l'adaptateur de dev, jamais déployé", () => {
    expect(devConfig.main).toBe('./dev/pages-functions-worker.js')
  })

  it('reste au plus près de la compatibility_date de production', () => {
    const prodDate = prodConfigSource.match(/compatibility_date\s*=\s*"([^"]+)"/)?.[1]
    // Le plugin s'appuie sur le RPC des Service Bindings : il lui faut au moins
    // 2024-04-03. On tolère donc que le dev soit en avance, mais jamais en
    // retard sur la production.
    expect(devConfig.compatibility_date >= prodDate).toBe(true)
    expect(devConfig.compatibility_date >= '2024-04-03').toBe(true)
  })
})
