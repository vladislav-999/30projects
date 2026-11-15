import { describe, expect, it } from 'vitest';
import { applyStoredTheme, isPageTheme, PAGE_THEMES } from './theme';

function fakeWindow(store: Record<string, string>, prefersLight = false) {
  return {
    localStorage: { getItem: (k: string) => store[k] ?? null },
    matchMedia: () => ({ matches: prefersLight }),
  };
}

describe('applyStoredTheme (runs before first paint)', () => {
  it('uses the saved theme and mode', () => {
    const root = { dataset: {} as Record<string, string | undefined> };
    applyStoredTheme(root, fakeWindow({ 'lp-theme': 'sunset', 'lp-mode': 'light' }));
    expect(root.dataset).toEqual({ lp: 'sunset', theme: 'light' });
  });

  it('falls back to neon + system color scheme when nothing is saved or values are invalid', () => {
    const root = { dataset: {} as Record<string, string | undefined> };
    applyStoredTheme(root, fakeWindow({ 'lp-theme': 'hacker', 'lp-mode': 'blue' }, true));
    expect(root.dataset).toEqual({ lp: 'neon', theme: 'light' });
  });

  it('survives blocked storage', () => {
    const root = { dataset: {} as Record<string, string | undefined> };
    const win = {
      localStorage: {
        getItem: () => {
          throw new Error('SecurityError');
        },
      },
      matchMedia: () => ({ matches: false }),
    };
    expect(() => applyStoredTheme(root, win)).not.toThrow();
    expect(root.dataset).toEqual({ lp: 'neon', theme: 'dark' });
  });

  it('stays self-contained so it can be inlined with toString()', () => {
    const inlined = new Function('root', 'win', `(${applyStoredTheme.toString()})(root, win)`);
    const root = { dataset: {} as Record<string, string | undefined> };
    inlined(root, fakeWindow({ 'lp-theme': 'mono' }));
    expect(root.dataset.lp).toBe('mono');
    expect(PAGE_THEMES.every(isPageTheme)).toBe(true);
  });
});
