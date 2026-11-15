<script lang="ts">
	import type { FocusFlow } from '#lib/focus.svelte.ts';
	import { MAX_MINUTES, MIN_MINUTES } from '#lib/settings.ts';
	import type { Mode } from '#lib/timer.ts';
	import Icon, { type IconName } from './Icon.svelte';
	import Toggle from './Toggle.svelte';

	let { app }: { app: FocusFlow } = $props();

	const durations: { mode: Mode; label: string }[] = [
		{ mode: 'focus', label: 'Focus' },
		{ mode: 'short', label: 'Short' },
		{ mode: 'long', label: 'Long' }
	];

	const notifyHint = $derived(
		app.notifyPermission === 'unsupported'
			? 'Not supported in this browser'
			: app.notifyPermission === 'denied'
				? 'Blocked in browser settings'
				: 'Alert when a round ends'
	);

	const rows = $derived<
		{
			icon: IconName;
			title: string;
			hint: string;
			checked: boolean;
			set: (v: boolean) => void;
			disabled?: boolean;
		}[]
	>([
		{
			icon: 'volume',
			title: 'Sound',
			hint: app.audioOk ? 'Soft bell · 60%' : 'Audio is not available',
			checked: app.settings.sound,
			set: (v) => {
				app.settings.sound = v;
				app.saveSettings();
			}
		},
		{
			icon: 'bell',
			title: 'Notifications',
			hint: notifyHint,
			checked: app.settings.notifications,
			disabled: app.notifyPermission === 'unsupported' || app.notifyPermission === 'denied',
			set: (v) => void app.setNotifications(v)
		},
		{
			icon: 'zap',
			title: 'Auto-start',
			hint: 'Start the next timer for you',
			checked: app.settings.autoStart,
			set: (v) => {
				app.settings.autoStart = v;
				app.saveSettings();
			}
		}
	]);
</script>

<section class="card panel" aria-labelledby="settings-title">
	<h2 id="settings-title" class="label">Session settings</h2>
	{#each rows as row, i (row.title)}
		{#if i > 0}<hr class="divider" />{/if}
		<div class="row">
			<span class="iconbox"><Icon name={row.icon} /></span>
			<div class="grow">
				<div class="title">{row.title}</div>
				<div class="hint" class:warn={row.disabled}>{row.hint}</div>
			</div>
			<Toggle checked={row.checked} label={row.title} disabled={row.disabled} onchange={row.set} />
		</div>
	{/each}

	<h3 class="label sub">Durations · min</h3>
	<div class="durations">
		{#each durations as d (d.mode)}
			<label class="tile">
				<input
					type="number"
					inputmode="numeric"
					min={MIN_MINUTES}
					max={MAX_MINUTES}
					value={app.settings.minutes[d.mode]}
					disabled={app.status !== 'idle' && app.mode === d.mode}
					onchange={(e) => app.updateMinutes(d.mode, Number(e.currentTarget.value))}
				/>
				<span>{d.label}</span>
			</label>
		{/each}
	</div>
	{#if app.status !== 'idle'}
		<p class="note">The running timer keeps its length. Changes apply to the next round.</p>
	{/if}
</section>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 22px;
	}
	.panel > .label:first-child {
		margin-bottom: 8px;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 14px;
		min-height: 56px;
	}
	.row .iconbox {
		width: 40px;
		height: 40px;
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	.title {
		font-weight: 600;
	}
	.hint {
		font-size: 13px;
		color: var(--muted);
	}
	.hint.warn {
		color: var(--ink);
	}
	.sub {
		margin: 14px 0 8px;
	}
	.durations {
		display: flex;
		gap: 8px;
	}
	.tile {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding: 12px;
		border-radius: 12px;
		background: var(--surface-2);
		border: 1px solid var(--border);
		cursor: text;
	}
	.tile:focus-within {
		border-color: var(--ink);
	}
	.tile input {
		all: unset;
		width: 100%;
		font-family: var(--font-display);
		font-size: 28px;
		line-height: 1.1;
		color: var(--text);
		-moz-appearance: textfield;
		appearance: textfield;
	}
	.tile input:disabled {
		color: var(--muted);
	}
	.tile input::-webkit-inner-spin-button,
	.tile input::-webkit-outer-spin-button {
		-webkit-appearance: none;
		margin: 0;
	}
	.tile span {
		margin-top: 4px;
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--muted);
	}
	.note {
		margin-top: 8px;
		font-size: 12px;
		color: var(--muted);
	}
</style>
