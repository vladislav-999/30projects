# LinkPage — Link-in-Bio Page

A fast, themeable link-in-bio page with every link in one JSON file.

**Live demo:** [link-in-bio.vercel.app](https://example.com) _(placeholder)_

![LinkPage screenshot](docs/screenshot.png)

## Features

- Avatar (or initials), name, handle, bio, 6 link buttons and social icons
- 4 page themes: **Neon**, **Minimal**, **Sunset**, **Mono**
- Dark / light toggle; both choices are saved in `localStorage`
- All links live in one file: [`src/data/links.json`](src/data/links.json)
- Build-time QR code for the share card (desktop)
- Error state if `links.json` is invalid, empty state if it has no links, custom 404
- Keyboard friendly, visible focus, `aria-pressed` toggles, respects `prefers-reduced-motion`

## Tech stack

- [Astro 5](https://astro.build) (static output)
- TypeScript (strict)
- Tailwind CSS 4 mapped to shared CSS-variable design tokens
- Self-hosted fonts via Fontsource (Anton, Inter, JetBrains Mono)
- `qrcode` (runs at build time only)
- Vitest, ESLint, Prettier

## Under the hood

The page is plain static HTML. The only JavaScript is a tiny `<theme-switcher>` custom
element (the one island), around 1 KB.

Each theme is about 10 lines of CSS variables (`--lp`, `--acc`, `--ink`, `--glow`) in
[`src/styles/global.css`](src/styles/global.css). Dark/light is a second axis
(`data-theme`), so every theme works in both modes.

To avoid a flash of the wrong theme, [`applyStoredTheme()`](src/lib/theme.ts) is
serialised into an inline `<script>` in `<head>`. It reads `localStorage` and sets
`data-theme` / `data-lp` on `<html>` **before the first paint**.

## Edit your links

Open `src/data/links.json` and change `profile`, `links` (icon names: `rocket`, `github`,
`package`, `calendar`, `mail`, `laptop`, `link`) and `socials`. The config is validated at
build time.

## Run locally

```bash
nvm use        # Node 22
npm install
npm run dev     # http://localhost:4321
npm test        # unit tests
npm run lint
npm run build   # astro check + static build to dist/
```

Deploys to Vercel with the default Astro settings.

---

Part of **30 Projects in 30 Days** by [@vladislav_io](https://instagram.com/vladislav_io).
