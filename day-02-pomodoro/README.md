# FocusFlow — Pomodoro Focus Timer

A Pomodoro timer that stays accurate in background tabs, with sound, notifications and daily stats.

**Live demo:** [focusflow.vercel.app](https://example.com) _(placeholder)_

![FocusFlow screenshot](docs/screenshot.png)

## Features

- Focus / Short break / Long break modes with a circular progress ring
- Long break after every 4 focus rounds, optional auto-start of the next timer
- Sound alert (a soft bell made with the Web Audio API, no audio files) and a browser notification when a session ends
- Remaining time in the tab title (`17:24 · Focus — FocusFlow`)
- Today's stats: sessions, focus minutes, day streak, plus a 7-day bar chart (saved in `localStorage`)
- Settings: durations, sound on/off, notifications on/off, auto-start
- "What are you working on?" label, `Space` to start/pause
- Survives a reload: a running session continues, or is counted if it ended while the tab was closed
- Dark / light mode, keyboard friendly, respects `prefers-reduced-motion`
- Loading skeleton for stats, empty state for the chart, error states for blocked notifications and blocked storage

## Tech stack

- SvelteKit 3 with Svelte 5 runes (`$state`, `$derived`, `$effect`)
- TypeScript (strict)
- `@sveltejs/adapter-static` (prerendered, no server)
- Web Notifications API, Web Audio API
- Plain SVG for the ring and the chart
- Self-hosted fonts via Fontsource
- Vitest, ESLint, Prettier, svelte-check

## Under the hood

The timer never counts `setInterval` ticks. When you press Start it saves the session's
**end timestamp** (`endAt`), and the remaining time is always `endAt - Date.now()`
(see [`src/lib/timer.ts`](src/lib/timer.ts) and [`src/lib/focus.svelte.ts`](src/lib/focus.svelte.ts)).

Browsers throttle timers in background tabs, sometimes to once a minute. A tick counter
would drift; this one is exact the moment the tab wakes up. A single one-shot
`setTimeout` at `endAt` makes the bell and notification fire on time even while the tab
is hidden, and `document.title` shows the remaining time.

## Run locally

```bash
nvm use        # Node 22
npm install
npm run dev     # http://localhost:5173
npm test        # unit tests
npm run lint    # Prettier + ESLint
npm run check   # svelte-check
npm run build   # static site in build/
```

Deploys to Vercel with the default settings (static output).

---

Part of **30 Projects in 30 Days** by [@vladislav_io](https://instagram.com/vladislav_io).
