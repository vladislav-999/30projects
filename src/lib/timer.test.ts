import { describe, expect, it } from 'vitest';
import { endAtFrom, formatClock, nextMode, progress, remainingMs } from './timer';

describe('timestamp-based timer math', () => {
	it('derives remaining time from the end timestamp, not from ticks', () => {
		const start = 1_700_000_000_000;
		const endAt = endAtFrom(start, 25 * 60_000);
		// A background tab may not run any interval for 10 minutes; the value is still exact.
		expect(remainingMs(endAt, start + 10 * 60_000)).toBe(15 * 60_000);
		expect(remainingMs(endAt, start + 26 * 60_000)).toBe(0);
	});

	it('formats the clock and rounds partial seconds up', () => {
		expect(formatClock(25 * 60_000)).toBe('25:00');
		expect(formatClock(17 * 60_000 + 23_400)).toBe('17:24');
		expect(formatClock(999)).toBe('00:01');
		expect(formatClock(0)).toBe('00:00');
		expect(formatClock(-5)).toBe('00:00');
	});

	it('reports progress between 0 and 1', () => {
		expect(progress(25 * 60_000, 25 * 60_000)).toBe(0);
		expect(progress(0, 25 * 60_000)).toBe(1);
		expect(progress(5 * 60_000, 20 * 60_000)).toBe(0.75);
	});

	it('cycles focus → short ×3, then a long break after the 4th focus', () => {
		expect(nextMode('focus', 1)).toBe('short');
		expect(nextMode('focus', 3)).toBe('short');
		expect(nextMode('focus', 4)).toBe('long');
		expect(nextMode('short', 1)).toBe('focus');
		expect(nextMode('long', 4)).toBe('focus');
	});
});
