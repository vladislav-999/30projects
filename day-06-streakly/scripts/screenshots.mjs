// Takes the README and Instagram screenshots with Playwright.
// Usage: npm run build && npm run screenshots
import { spawn } from 'node:child_process'
import { mkdir, readdir } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'

const PORT = 4406
const URL = `http://localhost:${PORT}/`
const DESKTOP = { width: 1440, height: 900 }
const MOBILE = { width: 390, height: 844 }

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
  stdio: 'ignore',
})

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(URL)).ok) return
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error('preview server did not start')
}

// Use Playwright's own Chromium; if this Playwright version's build isn't downloaded yet,
// fall back to any Chromium already in the Playwright cache (run `npx playwright install` to fix).
async function launchChromium() {
  try {
    return await chromium.launch()
  } catch (err) {
    const cache = join(homedir(), 'Library/Caches/ms-playwright')
    const dirs = (await readdir(cache).catch(() => []))
      .filter((d) => /^chromium-\d+$/.test(d))
      .sort()
      .reverse()
    for (const dir of dirs) {
      const app =
        'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
      try {
        return await chromium.launch({ executablePath: join(cache, dir, app) })
      } catch {
        // try the next one
      }
    }
    throw err
  }
}

async function open(browser, { viewport, theme, scale = 1 }) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: scale,
    colorScheme: theme,
    reducedMotion: 'reduce',
  })
  await context.addInitScript((t) => localStorage.setItem('t30-theme', t), theme)
  const page = await context.newPage()
  await page.goto(URL)
  // Fill the app with the built-in sample data (the same button users see in the empty state).
  await page.getByRole('button', { name: 'Or explore with sample data' }).click()
  await page.evaluate(() => document.fonts.ready)
  return { context, page }
}

try {
  await waitForServer()
  await mkdir('docs/slides', { recursive: true })
  const browser = await launchChromium()

  // Desktop, dark: README + slide 1. Hover a cell so the tooltip shows.
  {
    const { context, page } = await open(browser, { viewport: DESKTOP, theme: 'dark' })
    await page.locator('rect[data-i="352"]').hover()
    await page.screenshot({ path: 'docs/screenshot.png' })
    await page.screenshot({ path: 'docs/slides/01-desktop-dark.png' })
    await context.close()
  }
  // Desktop, light
  {
    const { context, page } = await open(browser, { viewport: DESKTOP, theme: 'light' })
    await page
      .getByRole('button', { name: /Ship one commit/ })
      .first()
      .click()
    await page.screenshot({ path: 'docs/slides/02-desktop-light.png' })
    await context.close()
  }
  // Mobile: heatmap + stats, then the habit list
  {
    const { context, page } = await open(browser, { viewport: MOBILE, theme: 'dark', scale: 3 })
    await page.screenshot({ path: 'docs/slides/03-mobile.png' })
    await page.locator('#today-title').scrollIntoViewIfNeeded()
    await page.evaluate(() => window.scrollBy(0, -16))
    await page.screenshot({ path: 'docs/slides/04-mobile.png' })
    await context.close()
  }
  await browser.close()
  console.log('Screenshots saved in docs/')
} finally {
  server.kill()
}
