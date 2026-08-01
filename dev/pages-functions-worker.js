/**
 * ADAPTATEUR DE DÉVELOPPEMENT — ce fichier n'est jamais déployé.
 *
 * En production, Cloudflare Pages route lui-même le dossier `functions/`
 * (routing par fichiers). @cloudflare/vite-plugin exécute un *Worker*, pas un
 * projet Pages : ce module reproduit donc, au-dessus du dossier `functions/`
 * laissé strictement intact, le sous-ensemble du routing Pages que ce projet
 * utilise réellement.
 *
 * Toute forme de routing Pages non reproductible ici (`_middleware.js`, routes
 * dynamiques `[param].js` / `[[path]].js`) fait échouer le démarrage du serveur
 * de dev, pour éviter une divergence silencieuse dev/prod.
 */

const FUNCTIONS_DIR = '/functions'

/**
 * Glob eager : l'entrée du Worker doit connaître toutes les routes de manière
 * synchrone.
 * - `*.test.js` DOIT être exclu : functions/api/forecast.test.js importe
 *   vitest, qui ne peut pas être évalué dans workerd.
 * - Les dossiers préfixés par `_` (functions/_shared/) ne sont jamais routés
 *   par Pages.
 * - Les fichiers `_middleware.js` ne sont volontairement PAS exclus, pour que
 *   la garde ci-dessous puisse les détecter.
 */
const FUNCTION_MODULES = import.meta.glob(
  [
    '/functions/**/*.js',
    '!/functions/**/*.test.js',
    '!/functions/_*/**',
    '!/functions/**/_*/**',
  ],
  { eager: true },
)

const METHOD_HANDLERS = {
  GET: 'onRequestGet',
  POST: 'onRequestPost',
  PUT: 'onRequestPut',
  PATCH: 'onRequestPatch',
  DELETE: 'onRequestDelete',
  HEAD: 'onRequestHead',
  OPTIONS: 'onRequestOptions',
}

/** `/functions/api/auth.js` -> `/api/auth` ; `/functions/index.js` -> `/` */
function routePathFor(modulePath) {
  const withoutExtension = modulePath.slice(FUNCTIONS_DIR.length).replace(/\.js$/, '')
  const routePath = withoutExtension.endsWith('/index')
    ? withoutExtension.slice(0, -'/index'.length)
    : withoutExtension
  return routePath === '' ? '/' : routePath
}

function buildRoutes(modules) {
  const routes = new Map()
  const unsupported = []

  for (const [modulePath, module] of Object.entries(modules)) {
    const fileName = modulePath.slice(modulePath.lastIndexOf('/') + 1)

    if (fileName === '_middleware.js') {
      unsupported.push(`${modulePath} — les chaînes de middleware Pages ne sont pas émulées`)
      continue
    }
    if (/[[\]]/.test(modulePath)) {
      unsupported.push(`${modulePath} — les segments de route dynamiques ne sont pas émulés`)
      continue
    }
    // Fichier préfixé par `_` : utilitaire, jamais une route en Pages.
    if (fileName.startsWith('_')) continue

    routes.set(routePathFor(modulePath), { modulePath, module })
  }

  return { routes, unsupported }
}

const { routes, unsupported } = buildRoutes(FUNCTION_MODULES)

if (unsupported.length > 0) {
  throw new Error(
    "L'adaptateur de dev (dev/pages-functions-worker.js) ne sait pas reproduire " +
      'le routing Pages de :\n' +
      unsupported.map((entry) => `  - ${entry}`).join('\n') +
      '\n\nLe dev divergerait silencieusement de la production, donc le serveur refuse de démarrer.\n' +
      "Étends l'adaptateur pour couvrir ces cas, ou teste contre le vrai runtime Pages avec :\n" +
      '  npm run preview:pages',
  )
}

/** Pages normalise le slash final (sauf sur la racine). */
function normalizePathname(pathname) {
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
}

export default {
  async fetch(request, env, ctx) {
    if (!env.ASSETS) {
      throw new Error(
        'Binding ASSETS absent. Ajoute `"assets": { "binding": "ASSETS", ' +
          '"not_found_handling": "single-page-application" }` dans wrangler.dev.jsonc.',
      )
    }

    const url = new URL(request.url)
    const route = routes.get(normalizePathname(url.pathname))

    // Aucune Function pour ce chemin : Pages servirait l'asset statique, avec
    // repli sur index.html pour les routes SPA. En dev ce repli vient de
    // `not_found_handling`, en prod de public/_redirects.
    if (!route) return env.ASSETS.fetch(request)

    const handler = route.module[METHOD_HANDLERS[request.method]] ?? route.module.onRequest
    // Route existante mais méthode non gérée : Pages ne matche pas la route et
    // laisse passer vers les assets.
    if (typeof handler !== 'function') return env.ASSETS.fetch(request)

    const context = {
      request,
      functionPath: url.pathname,
      env,
      params: {}, // pas de route dynamique dans functions/ (cf. garde ci-dessus)
      data: {},
      waitUntil: (promise) => ctx.waitUntil(promise),
      passThroughOnException: () => ctx.passThroughOnException(),
      // Sans _middleware.js, `next()` de Pages transmet au serveur d'assets.
      next: (input, init) =>
        env.ASSETS.fetch(input === undefined ? request : new Request(input, init)),
    }

    const response = await handler(context)

    if (!(response instanceof Response)) {
      throw new Error(
        `${route.modulePath} : le handler ${request.method} n'a pas renvoyé une Response.`,
      )
    }

    return response
  },
}
