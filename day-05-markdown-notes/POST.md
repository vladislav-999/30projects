# Instagram carousel — Day 05

## Slide 1 — Cover

**DAY 05 / 30**
**Inkdown — Markdown Notes**
Write in Markdown. See it live. Keep it on your device.

## Slide 2 — What it is

Inkdown is a notes app for people who like Markdown. You write on the left and see the
formatted note on the right, with tags, search, pinned notes and autosave. Notes stay in
your browser, and you can export any note as a .md file.

## Slide 3 — Tech stack

- React 19 + TypeScript
- Vite + React Router 7
- Dexie.js (IndexedDB)
- CodeMirror 6
- react-markdown + DOMPurify

## Slide 4 — Under the hood

Notes live in IndexedDB, not localStorage: no 5 MB limit, and tags have their own index,
so filtering is fast. The preview runs through DOMPurify, so a `<script>` hidden in a note
can never run. Autosave waits until you pause typing.

## Slide 5 — Save

Live demo + code: link in bio 🔗
Save this post for your next side project.
Next: Day 06 of 30 is coming tomorrow. Follow so you don't miss it 👀
