import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(async ({ command }) => {
  // Dev uniquement : @cloudflare/vite-plugin exécute les Pages Functions dans
  // workerd (D1, .dev.vars, bindings réels) derrière le même serveur Vite, via
  // l'adaptateur dev/pages-functions-worker.js.
  //
  // L'import est dynamique et conditionnel : `vite build` — donc le build
  // exécuté par Cloudflare Pages — ne charge jamais le plugin et produit
  // exactement le même dist/ (assets statiques seuls) qu'auparavant. En
  // production, les Functions restent routées par Pages.
  const cloudflarePlugins =
    command === 'serve'
      ? (await import('@cloudflare/vite-plugin')).cloudflare({
          configPath: './wrangler.dev.jsonc',
        })
      : []

  return {
    server: {
      // Le middleware CORS de Vite répond lui-même à toutes les requêtes
      // OPTIONS, ce qui court-circuiterait les handlers `onRequestOptions` des
      // Functions et donnerait des en-têtes CORS différents de la production.
      // On le désactive pour que les preflight atteignent le Worker.
      cors: false,
    },
    plugins: [
      react(),
      VitePWA({
        // Update is user-driven: the app decides when to apply it (no auto-reload).
        registerType: 'prompt',
        // Registration is done from React via virtual:pwa-register/react, not
        // auto-injected into index.html.
        injectRegister: null,
        manifest: {
          name: 'La Météo de Nico',
          short_name: 'Météo Nico',
          theme_color: '#1f1a13',
          background_color: '#f4efe4',
          display: 'standalone',
          icons: [
            {
              src: 'favicon.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: 'favicon.png',
              sizes: '512x512',
              type: 'image/png',
            },
            {
              src: 'favicon.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable',
            },
          ],
        },
      }),
      ...cloudflarePlugins,
    ],
  }
})
