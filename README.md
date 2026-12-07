# Converto — Currency Converter

A currency converter for 36 currencies that opens instantly, works offline and installs as an app.

**Live demo:** [vladislav-999.github.io/30projects/day-03-currency-converter](https://vladislav-999.github.io/30projects/day-03-currency-converter/)

![Converto screenshot](docs/screenshot.png)

## Features

- Convert between 36 currencies (USD, EUR, UAH, GBP, PLN, JPY and 30 more), swap button
- Currency picker with search (accent-insensitive: "zloty" finds Złoty)
- Favorite pairs grid: pin / unpin with the star, saved in `localStorage`
- 30-day rate chart for the selected pair (SVG)
- Offline mode: last saved rates, "updated X min ago" and an offline badge
- Installable PWA (manifest + service worker), with an Install button when the browser allows it
- Loading skeleton, empty favorites state, error states for "API down" and "offline with no saved rates"
- Dark / light mode, keyboard friendly, respects `prefers-reduced-motion`

## Tech stack

- Vue 3 (Composition API, `<script setup>`)
- TypeScript (strict)
- Pinia
- Vite
- `vite-plugin-pwa` (Workbox `generateSW`)
- [Frankfurter API v2](https://frankfurter.dev): free, no API key
- `flag-icons` (only the 36 flags used are bundled)
- Vitest, ESLint, Oxlint, Prettier

## Under the hood

**Stale-while-revalidate.** [`staleWhileRevalidate()`](src/lib/swr.ts) shows the cached
rates instantly, fetches fresh rates in the background, then saves them with a timestamp
and updates the screen. If the network fails, the cached rates stay on screen and the
badge switches to "Offline · rates from 2 h ago".

The **service worker** precaches the app shell (HTML, JS, CSS, fonts, flags) so the app
opens with no connection. The rates themselves are stored by the app with a timestamp,
which is what powers "updated X min ago".

On top of that, a small Vite plugin bakes the latest rates into the build
(`virtual:seed-rates`). A first-time visitor sees a result right away, even before the
API answers.

## Run locally

```bash
nvm use        # Node 22
npm install
npm run dev     # http://localhost:5173
npm test        # unit tests
npm run lint    # Oxlint + ESLint
npm run build   # type-check + production build in dist/
npm run preview # serve the build (service worker active)
```

Deploys to Vercel with the default Vite settings.

---

Part of **30 Projects in 30 Days** by [@vladislav_io](https://instagram.com/vladislav_io).
