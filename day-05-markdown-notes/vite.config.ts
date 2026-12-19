import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves the app from a sub-folder (BASE_PATH=/30projects/day-05-markdown-notes).
const base = (process.env.BASE_PATH ?? '').replace(/\/$/, '') + '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react()],
  build: {
    // The editor chunk (CodeMirror + Markdown + DOMPurify) is large but lazy-loaded on /note/:id.
    chunkSizeWarningLimit: 1000,
  },
})
