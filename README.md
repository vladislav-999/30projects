# 30 Projects in 30 Days

One small web app a day for 30 days, by [@vladislav_io](https://instagram.com/vladislav_io).

**Live:** https://vladislav-999.github.io/30projects/

| Day | Project | Stack | Live |
| --- | --- | --- | --- |
| 01 | [LinkPage — Link-in-Bio Page](day-01-link-in-bio) | Astro 5, TypeScript, Tailwind CSS 4 | [open](https://vladislav-999.github.io/30projects/day-01-link-in-bio/) |
| 02 | [FocusFlow — Pomodoro Focus Timer](day-02-pomodoro) | SvelteKit, Svelte 5 runes, TypeScript | [open](https://vladislav-999.github.io/30projects/day-02-pomodoro/) |
| 03 | [Converto — Currency Converter](day-03-currency-converter) | Vue 3, Pinia, TypeScript, vite-plugin-pwa | [open](https://vladislav-999.github.io/30projects/day-03-currency-converter/) |
| 04 | [Skycast — Weather Dashboard](day-04-weather-dashboard) | Next.js 15, React 19, TypeScript, Tailwind CSS 4, Recharts | [open](https://30days30projects-efdb.vercel.app/) (Vercel) |
| 05 | [Inkdown — Markdown Notes](day-05-markdown-notes) | React 19, Vite, React Router, Dexie, CodeMirror | [open](https://vladislav-999.github.io/30projects/day-05-markdown-notes/) |
| 06 | [Streakly — Habit Tracker](day-06-streakly) | React, Vite, TypeScript, Tailwind CSS 4 | [open](https://vladislav-999.github.io/30projects/day-06-streakly/) |

## How it works

Each `day-*` folder is a standalone project with its own `package.json`, README and tests.
On every push to `main`, [the deploy workflow](.github/workflows/deploy.yml) runs each
project's tests, builds it with `BASE_PATH=/30projects/<folder>`, and publishes everything
to GitHub Pages, together with the landing page in [`site/`](site).

## Run one project locally

```bash
cd day-01-link-in-bio
npm install
npm run dev
```

MIT licensed.
