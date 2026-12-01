# Instagram carousel — Day 02

## Slide 1 — Cover

**DAY 02 / 30**
**FocusFlow — Pomodoro Focus Timer**
25 minutes of focus, then a break. A timer you can trust in a background tab.

## Slide 2 — What it is

FocusFlow is a Pomodoro timer for deep work. It switches between focus, short break and
long break, rings a soft bell and sends a notification when time is up. It also tracks
your sessions, focus minutes and streak, with a chart of the last 7 days.

## Slide 3 — Tech stack

- SvelteKit + Svelte 5 runes
- TypeScript
- Web Notifications API
- Web Audio API (the bell is generated, no sound files)
- Plain SVG for the ring and chart

## Slide 4 — Under the hood

The timer does not count ticks. It saves the exact time the session ends and calculates
the remaining time from the clock. Browsers slow down timers in background tabs, but the
countdown stays correct, and the tab title always shows the time left.

## Slide 5 — Save

Live demo + code: link in bio 🔗
Save this post for your next focus session.
Tomorrow, Day 03: a currency converter that works offline ✈️
