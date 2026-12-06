import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// BASE=/v1/ pubblica una copia salvata sotto /v1/ (vedi scripts/snapshot.sh): senza PWA,
// così il service worker resta uno solo, quello dell'ultima versione.
const base = process.env.BASE ?? '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    base === '/' && VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Cerchio',
        short_name: 'Cerchio',
        description: 'Il buongiorno di ogni giorno, per chi vive da solo e per la sua famiglia.',
        lang: 'it',
        start_url: '/',
        display: 'standalone',
        background_color: '#F9FAFD',
        theme_color: '#F9FAFD',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { navigateFallback: '/index.html', navigateFallbackDenylist: [/^\/v\d+\//] },
    }),
  ],
})
