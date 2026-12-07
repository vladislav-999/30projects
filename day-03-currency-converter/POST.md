# Instagram carousel — Day 03

## Slide 1 — Cover

**DAY 03 / 30**
**Converto — Currency Converter**
36 currencies. Opens instantly. Works on a plane.

## Slide 2 — What it is

Converto converts money between 36 currencies with daily exchange rates. You can pin
your favorite pairs, see a 30-day chart and install it on your phone like an app. With
no internet, it still works with the last saved rates and shows how old they are.

## Slide 3 — Tech stack

- Vue 3 + Pinia
- TypeScript
- Vite + vite-plugin-pwa (Workbox)
- Frankfurter API (free, no key)
- SVG chart

## Slide 4 — Under the hood

It uses stale-while-revalidate: the app shows the saved rates right away, loads fresh
rates in the background, then updates the screen. A service worker caches the app itself,
so it opens offline, and every rate is saved with a timestamp for "updated 4 min ago".

## Slide 5 — Save

Live demo + code: link in bio 🔗
Save this post for your next trip.
Tomorrow, Day 04: a weather dashboard with a shareable link for every city 🌦️
