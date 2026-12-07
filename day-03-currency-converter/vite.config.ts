import { fileURLToPath, URL } from 'node:url'

import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

const SEED_URL =
  'https://api.frankfurter.dev/v2/rates?base=USD&quotes=EUR,UAH,GBP,PLN,JPY,CHF,CAD,AUD,CNY,CZK,DKK,SEK,NOK,HUF,RON,MDL,GEL,TRY,KZT,AED,SAR,ILS,INR,KRW,SGD,HKD,THB,IDR,MYR,PHP,NZD,BRL,MXN,ZAR,ISK'

/**
 * Bakes the latest rates into the build as `virtual:seed-rates`.
 * A first-time visitor sees a result instantly (and even offline); fresh rates replace it a moment later.
 * If the API is down at build time the seed is simply `null`.
 */
function seedRates(): Plugin {
  const id = 'virtual:seed-rates'
  let seed = 'null'
  return {
    name: 'seed-rates',
    resolveId: (source) => (source === id ? '\0' + id : undefined),
    async buildStart() {
      if (process.env.VITEST) return
      try {
        const res = await fetch(SEED_URL, { signal: AbortSignal.timeout(8000) })
        if (res.ok) seed = JSON.stringify({ value: await res.json(), savedAt: Date.now() })
      } catch {
        this.warn('Could not fetch seed rates; building without them.')
      }
    },
    load: (resolved) => (resolved === '\0' + id ? `export default ${seed}` : undefined),
  }
}

// GitHub Pages serves the app from a sub-folder (BASE_PATH=/30projects/day-03-currency-converter).
const base = (process.env.BASE_PATH ?? '').replace(/\/$/, '') + '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    vue(),
    seedRates(),
    // The service worker precaches the app shell (HTML, JS, CSS, fonts, flags) so the app opens offline.
    // Exchange rates are NOT cached by the service worker: the app stores them itself, with a
    // timestamp, so it can show "updated X min ago" (see src/lib/swr.ts).
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Converto — Currency Converter',
        short_name: 'Converto',
        description: 'Convert 36 currencies with live rates. Works offline.',
        theme_color: '#0B0B10',
        background_color: '#0B0B10',
        display: 'standalone',
        // start_url and scope default to `base`, so the installed app opens in its own folder.
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Non-Latin font subsets load on demand; no need to precache them.
        globIgnores: ['**/*-{cyrillic,cyrillic-ext,greek,greek-ext,vietnamese}-*.woff2'],
        navigateFallback: `${base}index.html`,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
