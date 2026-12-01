import type { Mode } from './timer';

export interface Settings {
	minutes: Record<Mode, number>;
	sound: boolean;
	notifications: boolean;
	autoStart: boolean;
	task: string;
}

export const DEFAULT_SETTINGS: Settings = {
	minutes: { focus: 25, short: 5, long: 15 },
	sound: true,
	notifications: false,
	autoStart: false,
	task: ''
};

export const MIN_MINUTES = 1;
export const MAX_MINUTES = 90;

export function clampMinutes(n: number): number {
	if (!Number.isFinite(n)) return MIN_MINUTES;
	return Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, Math.round(n)));
}

/** Merge whatever was stored with the defaults, so old or partial data never breaks the app. */
export function normalizeSettings(raw: unknown): Settings {
	const s = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<Settings>;
	const m = (s.minutes ?? {}) as Partial<Record<Mode, unknown>>;
	const pick = (mode: Mode) =>
		typeof m[mode] === 'number' ? clampMinutes(m[mode] as number) : DEFAULT_SETTINGS.minutes[mode];
	return {
		minutes: { focus: pick('focus'), short: pick('short'), long: pick('long') },
		sound: typeof s.sound === 'boolean' ? s.sound : DEFAULT_SETTINGS.sound,
		notifications: typeof s.notifications === 'boolean' ? s.notifications : false,
		autoStart: typeof s.autoStart === 'boolean' ? s.autoStart : false,
		task: typeof s.task === 'string' ? s.task.slice(0, 80) : ''
	};
}
