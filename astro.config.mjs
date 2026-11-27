// Vite types differ between Astro 5 (Vite 6) and @tailwindcss/vite, so this file is not type-checked.
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Static output: the page ships zero JS except the theme switcher island.
// BASE_PATH lets the same build run at the domain root (Vercel) or in a sub-folder
// (GitHub Pages: /30projects/day-01-link-in-bio). SITE_URL is the absolute origin.
export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH ?? '/',
  vite: { plugins: [tailwindcss()] },
});
