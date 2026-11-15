/** Small, failure-tolerant localStorage helpers (storage can be full, blocked or missing). */
export function loadJSON<T>(key: string, guard: (v: unknown) => v is T): T | null {
	try {
		const raw = localStorage.getItem(key);
		if (raw === null) return null;
		const parsed: unknown = JSON.parse(raw);
		return guard(parsed) ? parsed : null;
	} catch {
		return null;
	}
}

/** Returns false when the value could not be saved. */
export function saveJSON(key: string, value: unknown): boolean {
	try {
		localStorage.setItem(key, JSON.stringify(value));
		return true;
	} catch {
		return false;
	}
}

export const KEYS = {
	settings: 'ff-settings',
	stats: 'ff-stats',
	session: 'ff-session',
	mode: 'ff-mode'
} as const;
