export type Mode = 'focus' | 'short' | 'long';
export type Status = 'idle' | 'running' | 'paused';

export const MODES: readonly Mode[] = ['focus', 'short', 'long'];
export const ROUNDS_BEFORE_LONG = 4;

export const MODE_LABEL: Record<Mode, string> = {
	focus: 'Focus',
	short: 'Short break',
	long: 'Long break'
};

/**
 * The timer never counts ticks. It stores WHEN the session ends and derives the
 * remaining time from the wall clock, so a throttled background tab (where
 * setInterval may fire once a minute) still shows the right value the moment it wakes.
 */
export function remainingMs(endAt: number, now: number): number {
	return Math.max(0, endAt - now);
}

/** End timestamp for a session that still has `remaining` ms left, starting now. */
export function endAtFrom(now: number, remaining: number): number {
	return now + remaining;
}

/** 0 → just started, 1 → finished. */
export function progress(remaining: number, total: number): number {
	if (total <= 0) return 1;
	return Math.min(1, Math.max(0, 1 - remaining / total));
}

/** "17:24". Rounds UP so the display shows 25:00 at the start and 00:00 only at the very end. */
export function formatClock(ms: number): string {
	const totalSec = Math.ceil(Math.max(0, ms) / 1000);
	const m = Math.floor(totalSec / 60);
	const s = totalSec % 60;
	return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Which mode follows `mode`. `focusDone` = focus sessions finished in the current cycle (after this one). */
export function nextMode(mode: Mode, focusDone: number): Mode {
	if (mode !== 'focus') return 'focus';
	return focusDone > 0 && focusDone % ROUNDS_BEFORE_LONG === 0 ? 'long' : 'short';
}

export function durationMs(mode: Mode, minutes: Record<Mode, number>): number {
	return Math.round(minutes[mode] * 60_000);
}

export function formatTime(ts: number): string {
	const d = new Date(ts);
	return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
