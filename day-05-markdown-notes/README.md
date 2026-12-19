# Inkdown — Markdown Notes

A Markdown notes app with live preview, tags and search. Everything is saved in your browser.

**Live demo:** [vladislav-999.github.io/30projects/day-05-markdown-notes](https://vladislav-999.github.io/30projects/day-05-markdown-notes/)

![Inkdown screenshot](docs/screenshot.png)

## Features

- Notes list with search (`/` to focus) and a tag filter (chips with counts)
- Pinned notes first, then last edited
- Editor with **Write / Split / Preview** views (mobile: **Edit / Preview** tabs)
- CodeMirror 6 editor with Markdown highlighting, line numbers and a formatting toolbar (heading, bold, italic, code, link, quote, lists, checklist, image)
- Live preview with GitHub-flavoured Markdown (tables, task lists) and safe raw HTML
- Tags per note (add with Enter or comma, remove with ×)
- Debounced autosave with a "Saving… / Saved locally · 14:32" status
- Export a note as a `.md` file (tags go into front matter)
- Word count, reading time, cursor position, storage used
- Loading skeletons, empty states ("No notes yet", "No notes match"), error states (IndexedDB blocked, note not found), 404 page
- Dark / light mode, keyboard friendly, respects `prefers-reduced-motion`

## Tech stack

- React 19 + TypeScript (strict)
- Vite
- React Router 7 (the editor route is lazy-loaded)
- Dexie.js (IndexedDB) + `dexie-react-hooks`
- react-markdown + remark-gfm + rehype-raw
- DOMPurify
- CodeMirror 6
- Vitest (+ jsdom, fake-indexeddb), ESLint, Prettier

## Under the hood

- **IndexedDB instead of localStorage.** There's no 5 MB limit, writes are async so they
  never block typing, and queries use real indexes. `tags` is a multi-entry index
  (`*tags` in [`src/lib/db.ts`](src/lib/db.ts)), so "all notes tagged #work" is an indexed
  lookup, not a scan.
- **XSS-safe preview.** Notes may contain raw HTML. After Markdown is turned into an HTML
  tree, the whole tree goes through **DOMPurify** ([`src/lib/sanitize.ts`](src/lib/sanitize.ts))
  before React renders it. A `<script>`, an `onerror=` handler or a `javascript:` link in a
  note can never run. Try it in the welcome note.
- **Debounced autosave.** Every keystroke schedules a save, but IndexedDB is written only
  once you pause for 600 ms ([`src/lib/autosave.ts`](src/lib/autosave.ts)), and the
  pending save is flushed when you leave the page or hide the tab.

## Run locally

```bash
nvm use        # Node 22
npm install
npm run dev     # http://localhost:5173
npm test        # unit tests
npm run lint
npm run build   # type-check + production build in dist/
```

Deploys to Vercel with the default Vite settings. `vercel.json` rewrites all routes to
`index.html` so deep links like `/note/:id` work.

---

Part of **30 Projects in 30 Days** by [@vladislav_io](https://instagram.com/vladislav_io).
