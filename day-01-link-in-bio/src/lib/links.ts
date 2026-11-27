import { ICON_NAMES, type IconName } from './icons';

export interface Profile {
  name: string;
  handle: string;
  initials: string;
  avatar?: string;
  bio: string;
  shareUrl: string;
}

export interface LinkItem {
  title: string;
  subtitle?: string;
  url: string;
  icon: IconName;
  featured?: boolean;
}

export interface SocialItem {
  label: string;
  url: string;
  icon: IconName;
}

export interface LinksConfig {
  profile: Profile;
  links: LinkItem[];
  socials: SocialItem[];
}

export type ParseResult = { ok: true; data: LinksConfig } | { ok: false; errors: string[] };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const isNonEmptyString = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

function isHttpUrl(v: unknown): v is string {
  if (!isNonEmptyString(v)) return false;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:' || u.protocol === 'mailto:';
  } catch {
    return false;
  }
}

const isIcon = (v: unknown): v is IconName =>
  typeof v === 'string' && (ICON_NAMES as readonly string[]).includes(v);

/**
 * Validates src/data/links.json so a typo in the config shows a clear error
 * state on the page instead of a broken layout.
 */
export function parseLinksConfig(input: unknown): ParseResult {
  const errors: string[] = [];
  if (!isObject(input)) return { ok: false, errors: ['Config must be an object'] };

  const p = input.profile;
  if (!isObject(p)) errors.push('profile is missing');
  else {
    for (const key of ['name', 'handle', 'initials', 'bio'] as const) {
      if (!isNonEmptyString(p[key])) errors.push(`profile.${key} must be a non-empty string`);
    }
    if (!isHttpUrl(p.shareUrl)) errors.push('profile.shareUrl must be a valid URL');
  }

  const links = input.links;
  if (!Array.isArray(links)) errors.push('links must be an array');
  else
    links.forEach((l: unknown, i) => {
      if (!isObject(l)) return errors.push(`links[${i}] must be an object`);
      if (!isNonEmptyString(l.title)) errors.push(`links[${i}].title is required`);
      if (!isHttpUrl(l.url)) errors.push(`links[${i}].url must be a valid URL`);
      if (!isIcon(l.icon)) errors.push(`links[${i}].icon "${String(l.icon)}" is unknown`);
    });

  const socials = input.socials;
  if (!Array.isArray(socials)) errors.push('socials must be an array');
  else
    socials.forEach((s: unknown, i) => {
      if (!isObject(s)) return errors.push(`socials[${i}] must be an object`);
      if (!isNonEmptyString(s.label)) errors.push(`socials[${i}].label is required`);
      if (!isHttpUrl(s.url)) errors.push(`socials[${i}].url must be a valid URL`);
      if (!isIcon(s.icon)) errors.push(`socials[${i}].icon "${String(s.icon)}" is unknown`);
    });

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, data: input as unknown as LinksConfig };
}
