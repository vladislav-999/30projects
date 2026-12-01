import { asset } from '$app/paths';

let ctx: AudioContext | null = null;

/** Create/resume the AudioContext. Call from a click so autoplay rules allow sound later. */
export function unlockAudio(): boolean {
	try {
		const Ctor =
			window.AudioContext ??
			(window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
		if (!Ctor) return false;
		ctx ??= new Ctor();
		if (ctx.state === 'suspended') void ctx.resume();
		return true;
	} catch {
		return false;
	}
}

/** A soft two-tone bell synthesised with the Web Audio API (no audio files). */
export function playBell(volume = 0.6): void {
	if (!ctx && !unlockAudio()) return;
	const ac = ctx as AudioContext;
	const start = ac.currentTime + 0.02;
	const strikes = [0, 0.45];
	for (const offset of strikes) {
		for (const [freq, level] of [
			[880, 1],
			[1320, 0.35],
			[1760, 0.15]
		] as const) {
			const osc = ac.createOscillator();
			const gain = ac.createGain();
			osc.type = 'sine';
			osc.frequency.value = freq;
			const t = start + offset;
			gain.gain.setValueAtTime(0.0001, t);
			gain.gain.exponentialRampToValueAtTime(0.25 * volume * level, t + 0.015);
			gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
			osc.connect(gain).connect(ac.destination);
			osc.start(t);
			osc.stop(t + 1.7);
		}
	}
}

export type NotifyPermission = NotificationPermission | 'unsupported';

export function notificationPermission(): NotifyPermission {
	return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
}

export async function requestNotifications(): Promise<NotifyPermission> {
	if (typeof Notification === 'undefined') return 'unsupported';
	if (Notification.permission !== 'default') return Notification.permission;
	try {
		return await Notification.requestPermission();
	} catch {
		return 'denied';
	}
}

export function notify(title: string, body: string): void {
	if (notificationPermission() !== 'granted') return;
	try {
		new Notification(title, { body, tag: 'focusflow', icon: asset('/favicon.svg') });
	} catch {
		// Some mobile browsers only allow notifications from a service worker; skip quietly.
	}
}
