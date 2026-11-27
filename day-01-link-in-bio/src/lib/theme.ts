export const PAGE_THEMES = ['neon', 'minimal', 'sunset', 'mono'] as const;
export type PageTheme = (typeof PAGE_THEMES)[number];
export type ColorMode = 'dark' | 'light';

export const STORAGE_KEYS = { theme: 'lp-theme', mode: 'lp-mode' } as const;

export const isPageTheme = (v: unknown): v is PageTheme =>
  typeof v === 'string' && (PAGE_THEMES as readonly string[]).includes(v);

export const isColorMode = (v: unknown): v is ColorMode => v === 'dark' || v === 'light';

interface ThemeRoot {
  dataset: Record<string, string | undefined>;
}
interface ThemeWindow {
  localStorage: Pick<Storage, 'getItem'>;
  matchMedia: (q: string) => { matches: boolean };
}

/**
 * Runs as an inline <script> in <head>, BEFORE the first paint, so the page never
 * flashes the wrong theme. It is serialised with Function#toString() in
 * BaseLayout.astro, so it must stay self-contained: no imports, no outer constants.
 */
export function applyStoredTheme(root: ThemeRoot, win: ThemeWindow): void {
  let theme = 'neon';
  let mode = win.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  try {
    const t = win.localStorage.getItem('lp-theme');
    const m = win.localStorage.getItem('lp-mode');
    if (t === 'neon' || t === 'minimal' || t === 'sunset' || t === 'mono') theme = t;
    if (m === 'dark' || m === 'light') mode = m;
  } catch {
    // Storage blocked (private mode, sandboxed iframe): keep the defaults.
  }
  root.dataset.lp = theme;
  root.dataset.theme = mode;
}
