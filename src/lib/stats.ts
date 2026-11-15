/** Per-day totals keyed by local date "YYYY-MM-DD". */
export interface DayStats {
	sessions: number;
	focusMin: number;
}
export type Stats = Record<string, DayStats>;

export interface ChartDay {
	key: string;
	label: string;
	minutes: number;
	sessions: number;
	isToday: boolean;
}

const KEEP_DAYS = 120;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function dayKey(d: Date): string {
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, '0');
	const day = String(d.getDate()).padStart(2, '0');
	return `${y}-${m}-${day}`;
}

function addDays(d: Date, n: number): Date {
	const copy = new Date(d);
	copy.setDate(copy.getDate() + n);
	return copy;
}

/** Returns a NEW stats object with one finished focus session added; old days are pruned. */
export function addSession(stats: Stats, at: Date | number, minutes: number): Stats {
	const when = new Date(at);
	const key = dayKey(when);
	const prev = stats[key] ?? { sessions: 0, focusMin: 0 };
	const next: Stats = {
		...stats,
		[key]: {
			sessions: prev.sessions + 1,
			focusMin: Math.round((prev.focusMin + minutes) * 10) / 10
		}
	};
	const cutoff = dayKey(addDays(when, -KEEP_DAYS));
	for (const k of Object.keys(next)) if (k < cutoff) delete next[k];
	return next;
}

/** The last 7 days, oldest first, for the bar chart. */
export function last7Days(stats: Stats, today: Date): ChartDay[] {
	return Array.from({ length: 7 }, (_, i) => {
		const d = addDays(today, i - 6);
		const key = dayKey(d);
		const s = stats[key];
		return {
			key,
			label: i === 6 ? 'Today' : WEEKDAYS[d.getDay()],
			minutes: Math.round(s?.focusMin ?? 0),
			sessions: s?.sessions ?? 0,
			isToday: i === 6
		};
	});
}

/** Consecutive days with at least one session, ending today (or yesterday if today is still empty). */
export function streak(stats: Stats, today: Date): number {
	let d = stats[dayKey(today)]?.sessions ? today : addDays(today, -1);
	let count = 0;
	while ((stats[dayKey(d)]?.sessions ?? 0) > 0) {
		count++;
		d = addDays(d, -1);
	}
	return count;
}

export function isStats(v: unknown): v is Stats {
	if (typeof v !== 'object' || v === null) return false;
	return Object.entries(v).every(
		([k, s]) =>
			/^\d{4}-\d{2}-\d{2}$/.test(k) &&
			typeof s === 'object' &&
			s !== null &&
			typeof (s as DayStats).sessions === 'number' &&
			typeof (s as DayStats).focusMin === 'number'
	);
}
