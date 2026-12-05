import { defineConfig } from 'vitest/config'

// Tests run in Europe/Kyiv so the DST tests cross a real clock change
// (last Sunday of March and October).
process.env.TZ = 'Europe/Kyiv'

export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})
