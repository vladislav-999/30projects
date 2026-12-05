# Instagram carousel — Day 06

## Slide 1 — Cover

Coding Project
Day 06 of 30
**Streakly** Habit Tracker

## Slide 2 — About

**Small Daily Wins**

Streakly tracks your habits. Tick a box each day and keep your streak going.

Every check-in lights up one square on a year-long heatmap, like GitHub.

## Slide 3 — What This Project Teaches

Date math without bugs: streaks count calendar days, so midnight and DST are safe.

Drawing a 371-square grid fast in plain SVG, with no chart library at all.

## Slide 4 — The Stack Behind It

React and TypeScript build the UI. Zustand keeps habits saved in the browser.

date-fns does the day math. Tailwind styles it.

Stack:

- React 19 + TypeScript
- Vite
- Zustand (persist)
- date-fns
- Tailwind CSS 4

## Slide 5 — Why This Stack

No server and no SEO needs, so a Vite single-page app is the simplest setup.

Zustand persist saves all your habits to localStorage with one line of config.

## Slide 6 — CTA

Save For Later
Comment “DAY6” - To get link!

---

## Screenshots for slides 2–5

| Slide | File                               | What it shows                                                      |
| ----- | ---------------------------------- | ------------------------------------------------------------------ |
| 2     | `docs/slides/01-desktop-dark.png`  | Desktop, dark: full heatmap with a tooltip, stats and today's list |
| 3     | `docs/slides/03-mobile.png`        | Mobile: heatmap scrolled to the latest weeks, stats row            |
| 4     | `docs/slides/02-desktop-light.png` | Desktop, light: heatmap filtered to one habit                      |
| 5     | `docs/slides/04-mobile.png`        | Mobile: today's habits with streak flames, export / import         |
