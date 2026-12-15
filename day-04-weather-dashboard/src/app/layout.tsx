import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './globals.css'

import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { ThemeToggle } from '@/components/ThemeToggle'

export const metadata: Metadata = {
  title: { default: 'Skycast — Weather Dashboard', template: '%s · Skycast' },
  description: 'Search any city and get the current weather, a 24-hour chart and a 7-day forecast.',
}

export const viewport: Viewport = { themeColor: '#0B0B10' }

// Applies the saved dark/light choice before first paint (no flash of the wrong theme).
const themeScript = `(function(){var m=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';try{var s=localStorage.getItem('sky-mode');if(s==='dark'||s==='light')m=s}catch(e){}document.documentElement.dataset.theme=m})()`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-app="sky" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-bg text-fg relative min-h-dvh">
        <div className="bgdots" aria-hidden="true" />
        <a
          href="#main"
          className="focus:rounded-ctl focus:bg-surface sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <header className="border-line relative z-10 flex h-16 items-center justify-between border-b px-5 md:h-[76px] md:px-12">
          <Link
            href="/"
            className="text-fg flex items-center gap-3 no-underline"
            aria-label="Skycast home"
          >
            <span className="mark" aria-hidden="true">
              30
            </span>
            <span>
              <span className="block text-[17px] font-bold tracking-tight">Skycast</span>
              <span className="label block text-[11px]!">Day 04 / 30</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="pill hidden md:inline-flex">
              <span className="pill-dot" />
              30 PROJECTS IN 30 DAYS
            </span>
            <ThemeToggle />
          </div>
        </header>

        {children}

        <footer className="relative z-10 flex justify-center px-5 pt-10 pb-8">
          <span className="pill">
            <span className="pill-dot" />
            Day 04 / 30 · built by @vladislav_io
          </span>
        </footer>
      </body>
    </html>
  )
}
