# Instagram carousel — Day 04

## Slide 1 — Cover

**DAY 04 / 30**
**Skycast — Weather Dashboard**
Any city, one link, the full forecast.

## Slide 2 — What it is

Skycast is a weather dashboard. Type a city (or use your location) and you get the
current weather, a 24-hour temperature chart, a 7-day forecast and details like wind,
UV, air quality and sunset time. Every city page has its own link you can share.

## Slide 3 — Tech stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS 4
- Open-Meteo APIs (free, no key)
- Recharts

## Slide 4 — Under the hood

Search waits 300 ms after you stop typing before it calls the API, so fast typing never
floods it. The city and its coordinates live in the URL, and the forecast is fetched on
the server and cached for 10 minutes.

## Slide 5 — Save

Live demo + code: link in bio 🔗
Save this post for your next dashboard.
Tomorrow, Day 05: a Markdown notes app that keeps everything in your browser 📝
