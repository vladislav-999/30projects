# Streakly — Habit Tracker

Tick your habits every day and watch a GitHub-style heatmap fill up. No account, no server: everything stays in your browser.

**Live demo:** [vladislav-999.github.io/30projects/day-06-streakly](https://vladislav-999.github.io/30projects/day-06-streakly/)

![Streakly screenshot](docs/screenshot.png)

## Features

- Add, edit and delete habits (name + emoji); tick today's check-in
- GitHub-style heatmap: 53 × 7 grid covering the last 365 days, 5 intensity levels,
  month and weekday labels, tooltip with date and count (mouse, or arrow keys on the grid)
- Filter the heatmap by habit
- Current and best streak per habit; stats row with total check-ins, longest streak and
  completion % of planned days
- All data in `localStorage` (Zustand `persist`); export a JSON backup and import it again
- Empty state with one-click starter habits and optional sample data, a loading skeleton while
  storage is read, and an error banner when the browser blocks storage
- Today rolls over at local midnight, even if the tab stays open
- Dark / light mode, keyboard friendly (native `<dialog>`), respects `prefers-reduced-motion`

## Tech stack

- React 19 + TypeScript (strict)
- Vite 8
- Zustand 5 with the `persist` middleware
- date-fns 4
- Tailwind CSS 4 (series tokens mapped with `@theme`)
- Self-hosted fonts via Fontsource (Anton, Inter, JetBrains Mono)
- Vitest + Testing Library, ESLint, Prettier, Playwright (screenshots)

## Under the hood

- **Streaks use local calendar days, not 24-hour gaps.** Every check-in is stored as a local
  `yyyy-MM-dd` key, and streak math steps day by day with date-fns (`startOfDay`, `subDays`,
  `differenceInCalendarDays`) in [`src/lib/streaks.ts`](src/lib/streaks.ts). A check-in at 23:59
  and one at 00:01 are two days in a row, and the 23- or 25-hour day of a DST change still
  counts as one day. The tests run in `Europe/Kyiv` and cross both clock changes.
- **The heatmap is plain SVG.** No chart library: 371 `<rect>`s in one `<svg>`
  ([`src/components/Heatmap.tsx`](src/components/Heatmap.tsx)). The grid is computed once with
  `useMemo` and only rebuilt when check-ins, the filter or the day change. The squares live in a
  memoised component, so hovering (which only moves the tooltip) never re-renders them, and one
  `pointerover` listener on the `<svg>` handles every cell.
- **Storage can fail.** `localStorage` throws in some private modes or when cookies are blocked.
  The store uses a small wrapper ([`src/lib/store.ts`](src/lib/store.ts)) that catches this and
  shows a banner instead of crashing.

## Run locally

```bash
nvm use            # Node 22
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run lint
npm run build      # type-check + static build in dist/
npm run screenshots  # after a build: docs/screenshot.png + docs/slides/*
```

The build is plain static files. Deploy `dist/` to Vercel (default Vite settings) or GitHub
Pages; for a sub-folder, build with `BASE_PATH=/repo-name npm run build`.

---

Part of **30 Projects in 30 Days** by [@vladislav_io](https://instagram.com/vladislav_io) — Day 06 / 30.
