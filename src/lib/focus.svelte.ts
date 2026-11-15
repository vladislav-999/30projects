import {
	playBell,
	notify,
	notificationPermission,
	requestNotifications,
	unlockAudio
} from './alerts';
import type { NotifyPermission } from './alerts';
import { DEFAULT_SETTINGS, clampMinutes, normalizeSettings, type Settings } from './settings';
import { addSession, isStats, type Stats } from './stats';
import { KEYS, loadJSON, saveJSON } from './storage';
import {
	MODES,
	MODE_LABEL,
	durationMs,
	endAtFrom,
	nextMode,
	remainingMs,
	type Mode,
	type Status
} from './timer';

interface SavedSession {
	mode: Mode;
	status: Status;
	endAt: number | null;
	pausedRemaining: number | null;
	sessionTotal: number | null;
	focusDone: number;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isSaved = (v: unknown): v is SavedSession =>
	isObject(v) &&
	MODES.includes(v.mode as Mode) &&
	['idle', 'running', 'paused'].includes(v.status as string) &&
	typeof v.focusDone === 'number';

/** All timer state, built on Svelte 5 runes. */
export class FocusFlow {
	settings = $state<Settings>(structuredClone(DEFAULT_SETTINGS));
	stats = $state<Stats>({});
	mode = $state<Mode>('focus');
	status = $state<Status>('idle');
	/** Wall-clock timestamp when the running session ends. The single source of truth. */
	endAt = $state<number | null>(null);
	pausedRemaining = $state<number | null>(null);
	sessionTotal = $state<number | null>(null);
	focusDone = $state(0);
	now = $state(Date.now());

	ready = $state(false);
	storageOk = $state(true);
	notifyPermission = $state<NotifyPermission>('default');
	audioOk = $state(true);

	total = $derived(this.sessionTotal ?? durationMs(this.mode, this.settings.minutes));
	remaining = $derived(
		this.status === 'running' && this.endAt !== null
			? remainingMs(this.endAt, this.now)
			: (this.pausedRemaining ?? this.total)
	);
	round = $derived((this.focusDone % 4) + 1);

	#tick: ReturnType<typeof setInterval> | undefined;
	#finish: ReturnType<typeof setTimeout> | undefined;

	/** Load saved data. Runs in the browser only. */
	init(): () => void {
		const settings = loadJSON(KEYS.settings, isObject);
		this.settings = normalizeSettings(settings ?? DEFAULT_SETTINGS);
		this.stats = loadJSON(KEYS.stats, isStats) ?? {};
		this.notifyPermission = notificationPermission();
		if (this.notifyPermission !== 'granted') this.settings.notifications = false;
		this.storageOk = saveJSON(KEYS.settings, this.settings);

		const saved = loadJSON(KEYS.session, isSaved);
		if (saved) {
			this.mode = saved.mode;
			this.focusDone = saved.focusDone;
			this.status = saved.status;
			this.endAt = saved.endAt;
			this.pausedRemaining = saved.pausedRemaining;
			this.sessionTotal = saved.sessionTotal;
			if (saved.status === 'running' && saved.endAt !== null) {
				// The tab was closed or reloaded mid-session: finish it if its end time has passed.
				if (saved.endAt <= Date.now()) this.complete(true);
				else this.#schedule();
			}
		}

		const onVisible = () => this.#sync();
		document.addEventListener('visibilitychange', onVisible);
		this.ready = true;
		return () => {
			document.removeEventListener('visibilitychange', onVisible);
			this.#clearTimers();
		};
	}

	start(): void {
		if (this.status === 'running') return;
		this.audioOk = unlockAudio();
		const now = Date.now();
		this.sessionTotal ??= durationMs(this.mode, this.settings.minutes);
		this.endAt = endAtFrom(now, this.pausedRemaining ?? this.sessionTotal);
		this.now = now;
		this.pausedRemaining = null;
		this.status = 'running';
		this.#schedule();
		this.#persist();
	}

	pause(): void {
		if (this.status !== 'running' || this.endAt === null) return;
		this.pausedRemaining = remainingMs(this.endAt, Date.now());
		this.endAt = null;
		this.status = 'paused';
		this.#clearTimers();
		this.#persist();
	}

	toggle(): void {
		if (this.status === 'running') this.pause();
		else this.start();
	}

	reset(): void {
		this.#clearTimers();
		this.status = 'idle';
		this.endAt = null;
		this.pausedRemaining = null;
		this.sessionTotal = null;
		this.#persist();
	}

	setMode(mode: Mode): void {
		this.reset();
		this.mode = mode;
		this.#persist();
	}

	/** Skip to the next mode without counting the current session. */
	skip(): void {
		const next = nextMode(this.mode, this.mode === 'focus' ? this.focusDone + 1 : this.focusDone);
		this.setMode(next);
	}

	/** Called when a session reaches 00:00. `silent` = it ended while the page was closed. */
	complete(silent = false): void {
		this.#clearTimers();
		const finished = this.mode;
		if (finished === 'focus') {
			this.focusDone += 1;
			const minutes = (this.sessionTotal ?? this.total) / 60_000;
			this.stats = addSession(this.stats, this.endAt ?? Date.now(), minutes);
			this.storageOk = saveJSON(KEYS.stats, this.stats);
		}
		const next = nextMode(finished, this.focusDone);
		if (!silent) {
			if (this.settings.sound) playBell();
			if (this.settings.notifications) {
				notify(
					finished === 'focus' ? 'Focus session done' : 'Break is over',
					`Next up: ${MODE_LABEL[next]} · ${this.settings.minutes[next]} min`
				);
			}
		}
		this.mode = next;
		this.status = 'idle';
		this.endAt = null;
		this.pausedRemaining = null;
		this.sessionTotal = null;
		this.now = Date.now();
		this.#persist();
		if (this.settings.autoStart && !silent) this.start();
	}

	updateMinutes(mode: Mode, value: number): void {
		this.settings.minutes[mode] = clampMinutes(value);
		this.saveSettings();
	}

	async setNotifications(on: boolean): Promise<void> {
		if (on) {
			this.notifyPermission = await requestNotifications();
			on = this.notifyPermission === 'granted';
		}
		this.settings.notifications = on;
		this.saveSettings();
	}

	saveSettings(): void {
		this.storageOk = saveJSON(KEYS.settings, this.settings);
	}

	clearStats(): void {
		this.stats = {};
		this.storageOk = saveJSON(KEYS.stats, this.stats);
	}

	#schedule(): void {
		this.#clearTimers();
		if (this.endAt === null) return;
		// The interval only refreshes the UI; it can be throttled in a background tab without harm.
		this.#tick = setInterval(() => this.#sync(), 250);
		// One-shot timeout so the bell/notification fires on time even when the tab is hidden
		// (browsers throttle chained intervals much harder than a single timeout).
		this.#finish = setTimeout(() => this.#sync(), Math.max(0, this.endAt - Date.now()) + 20);
	}

	#sync(): void {
		this.now = Date.now();
		if (this.status === 'running' && this.endAt !== null && this.endAt <= this.now) this.complete();
	}

	#clearTimers(): void {
		clearInterval(this.#tick);
		clearTimeout(this.#finish);
	}

	#persist(): void {
		const saved: SavedSession = {
			mode: this.mode,
			status: this.status,
			endAt: this.endAt,
			pausedRemaining: this.pausedRemaining,
			sessionTotal: this.sessionTotal,
			focusDone: this.focusDone
		};
		this.storageOk = saveJSON(KEYS.session, saved);
	}
}
