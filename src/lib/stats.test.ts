import { describe, expect, it } from 'vitest';
import { addSession, last7Days, streak, type Stats } from './stats';

const day = (s: string) => new Date(`${s}T12:00:00`);

describe('daily stats', () => {
	it('adds sessions per local day and builds a 7-day chart ending today', () => {
		let stats: Stats = {};
		stats = addSession(stats, day('2026-11-14'), 25);
		stats = addSession(stats, day('2026-11-14'), 25);
		stats = addSession(stats, day('2026-11-10'), 50);

		const chart = last7Days(stats, day('2026-11-14'));
		expect(chart).toHaveLength(7);
		expect(chart[6]).toMatchObject({ key: '2026-11-14', label: 'Today', minutes: 50, sessions: 2 });
		expect(chart[2]).toMatchObject({ key: '2026-11-10', label: 'Tue', minutes: 50 });
		expect(chart[0].key).toBe('2026-11-08');
	});

	it('counts the streak of consecutive days, allowing today to be empty', () => {
		const stats: Stats = {
			'2026-11-11': { sessions: 1, focusMin: 25 },
			'2026-11-12': { sessions: 2, focusMin: 50 },
			'2026-11-13': { sessions: 1, focusMin: 25 }
		};
		expect(streak(stats, day('2026-11-13'))).toBe(3);
		expect(streak(stats, day('2026-11-14'))).toBe(3);
		expect(streak(stats, day('2026-11-15'))).toBe(0);
	});
});
