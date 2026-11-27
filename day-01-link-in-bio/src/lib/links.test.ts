import { describe, expect, it } from 'vitest';
import config from '../data/links.json';
import { parseLinksConfig } from './links';

describe('parseLinksConfig', () => {
  it('accepts the real links.json with 6 links', () => {
    const result = parseLinksConfig(config);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.links).toHaveLength(6);
  });

  it('reports bad URLs and unknown icons', () => {
    const broken = structuredClone(config) as Record<string, unknown> & typeof config;
    broken.links[0].url = 'not a url';
    broken.links[1].icon = 'unicorn';
    const result = parseLinksConfig(broken);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContain('links[0].url must be a valid URL');
      expect(result.errors).toContain('links[1].icon "unicorn" is unknown');
    }
  });
});
