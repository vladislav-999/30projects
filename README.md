# Skycast — Weather Dashboard

Search any city and get its current weather, a 24-hour chart and a 7-day forecast, all behind a link you can share.

**Live demo:** [30days30projects-efdb.vercel.app](https://30days30projects-efdb.vercel.app/)

![Skycast screenshot](docs/screenshot.png)

## Features

- `/`: city search with autocomplete (debounced, keyboard friendly, `⌘K` to focus), "Use my location", popular cities and recent cities
- `/city/[slug]?lat=..&lon=..`: current weather, feels like, high/low, wind, humidity, rain chance
- 24-hour temperature chart (Recharts) plus hourly icons
- 7-day forecast
- Detail tiles: wind with compass, humidity and dew point, UV index, feels like, pressure, visibility, air quality (US AQI), sunrise/sunset, precipitation for the next 12 hours
- °C / °F toggle stored in the URL, so a shared link keeps the units
- Loading skeleton (`loading.tsx`), empty states (no recent cities, no search results), error states (API down, offline, missing coordinates), custom 404
- Dark / light mode, accessible combobox, respects `prefers-reduced-motion`

## Tech stack

- Next.js 15 (App Router, Server Components)
- TypeScript (strict)
- Tailwind CSS 4 mapped to shared CSS-variable design tokens
- Open-Meteo [Forecast](https://open-meteo.com/en/docs), [Geocoding](https://open-meteo.com/en/docs/geocoding-api) and [Air Quality](https://open-meteo.com/en/docs/air-quality-api) APIs (free, no key)
- Recharts (loaded on demand, browser only)
- Self-hosted fonts via Fontsource
- Vitest, ESLint, Prettier

## Under the hood

- **Debounced search.** The search box calls the geocoding API only after you stop typing
  for **300 ms** (see [`src/lib/debounce.ts`](src/lib/debounce.ts)). Any request still in
  flight is aborted, so typing "Lisbon" sends one request instead of six.
- **The city lives in the URL.** `/city/kyiv?lat=50.45&lon=30.52`: every forecast is a link
  you can bookmark or send to a friend ([`cityHref()`](src/lib/city.ts)).
- **Server-side fetch, cached for 10 minutes.** The forecast is fetched in a Server
  Component with `fetch(url, { next: { revalidate: 600 } })`
  ([`getForecast()`](src/lib/weather.ts)), so repeat visits to a popular city come from
  Next's data cache instead of the API.

## Run locally

```bash
nvm use        # Node 22
npm install
npm run dev     # http://localhost:3000
npm test        # unit tests
npm run lint
npm run build
npm start       # serve the production build
```

Deploys to Vercel with zero config (import the repo and set the Root Directory to this folder).

---

Part of **30 Projects in 30 Days** by [@vladislav_io](https://instagram.com/vladislav_io).
