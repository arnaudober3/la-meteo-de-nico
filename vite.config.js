import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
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
  ],
})
