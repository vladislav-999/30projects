import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// BASE_PATH lets the same build live at the domain root (Vercel) or in a sub-folder
// (GitHub Pages, e.g. BASE_PATH=/30projects/day-06-streakly).
const base = process.env.BASE_PATH ? `${process.env.BASE_PATH.replace(/\/$/, '')}/` : '/'

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
})
