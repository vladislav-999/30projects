// Vite types differ between Astro 5 (Vite 6) and @tailwindcss/vite, so this file is not type-checked.
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Static output: the page ships zero JS except the theme switcher island.
export default defineConfig({
  output: 'static',
  vite: { plugins: [tailwindcss()] },
});
