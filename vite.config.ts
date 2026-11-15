import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // The editor chunk (CodeMirror + Markdown + DOMPurify) is large but lazy-loaded on /note/:id.
    chunkSizeWarningLimit: 1000,
  },
})
