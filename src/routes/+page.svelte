<script lang="ts">
	import { onMount } from 'svelte';
	import Icon, { type IconName } from '#lib/components/Icon.svelte';
	import SettingsPanel from '#lib/components/SettingsPanel.svelte';
	import StatsPanel from '#lib/components/StatsPanel.svelte';
	import TimerRing from '#lib/components/TimerRing.svelte';
	import { FocusFlow } from '#lib/focus.svelte.ts';
	import {
		MODE_LABEL,
		ROUNDS_BEFORE_LONG,
		formatClock,
		formatTime,
		progress,
		type Mode
	} from '#lib/timer.ts';

	const app = new FocusFlow();
	onMount(() => app.init());

	const tabs: { mode: Mode; label: string; short: string; icon: IconName }[] = [
		{ mode: 'focus', label: 'Focus', short: 'Focus', icon: 'timer' },
		{ mode: 'short', label: 'Short break', short: 'Short', icon: 'coffee' },
		{ mode: 'long', label: 'Long break', short: 'Long', icon: 'sofa' }
	];

	const clock = $derived(formatClock(app.remaining));
	const ringProgress = $derived(app.status === 'idle' ? 0 : progress(app.remaining, app.total));
	const ringLabel = $derived(
		app.mode === 'focus'
			? `Focus · round ${app.round} of ${ROUNDS_BEFORE_LONG}`
			: MODE_LABEL[app.mode]
	);
	const caption = $derived(
		app.status === 'running' && app.endAt !== null
			? `ends at ${formatTime(app.endAt)}`
			: app.status === 'paused'
				? 'paused'
				: `ready · ${app.settings.minutes[app.mode]} min`
	);
	const ariaTime = $derived.by(() => {
		const s = Math.ceil(app.remaining / 1000);
		return `${Math.floor(s / 60)} minutes ${s % 60} seconds remaining`;
	});

	// Show the remaining time in the tab title, so it is visible from other tabs.
	$effect(() => {
		document.title =
			app.status === 'idle'
				? 'FocusFlow — Pomodoro focus timer'
				: `${app.status === 'paused' ? '⏸ ' : ''}${clock} · ${MODE_LABEL[app.mode]} — FocusFlow`;
	});

	function onKey(e: KeyboardEvent) {
		const target = e.target as HTMLElement;
		if (target.closest('input, textarea, button, [contenteditable]')) return;
		if (e.code === 'Space') {
			e.preventDefault();
			app.toggle();
		}
	}
</script>

<svelte:head>
	<title>FocusFlow — Pomodoro focus timer</title>
</svelte:head>
<svelte:window onkeydown={onKey} />

<main>
	<div class="blob glow" aria-hidden="true"></div>
	<h1 class="sr-only">FocusFlow Pomodoro timer</h1>

	<div class="settings"><SettingsPanel {app} /></div>

	<section class="timer" aria-label="Timer">
		<div class="seg grad modes" role="group" aria-label="Timer mode">
			{#each tabs as t (t.mode)}
				<button
					type="button"
					aria-pressed={app.mode === t.mode}
					onclick={() => app.setMode(t.mode)}
				>
					<Icon name={t.icon} size={16} />
					<span class="long-label">{t.label}</span><span class="short-label">{t.short}</span>
				</button>
			{/each}
		</div>

		<TimerRing progress={ringProgress} label={ringLabel} {clock} {caption} ariaLabel={ariaTime} />
		<p class="sr-only" aria-live="polite">
			{app.status === 'idle' ? `${MODE_LABEL[app.mode]} ready` : ''}
		</p>

		<div class="controls">
			<button
				type="button"
				class="btn btn-icon"
				aria-label="Reset timer"
				onclick={() => app.reset()}
			>
				<Icon name="reset" />
			</button>
			<button type="button" class="btn btn-primary btn-lg main-btn" onclick={() => app.toggle()}>
				{#if app.status === 'running'}
					<Icon name="pause" /> Pause
				{:else if app.status === 'paused'}
					<Icon name="play" /> Resume
				{:else}
					<Icon name="play" /> Start
				{/if}
			</button>
			<button
				type="button"
				class="btn btn-icon"
				aria-label={app.mode === 'focus' ? 'Skip to break' : 'Skip to focus'}
				onclick={() => app.skip()}
			>
				<Icon name="skip" />
			</button>
		</div>

		<label class="pill task">
			<Icon name="target" size={16} />
			<span class="sr-only">What are you working on?</span>
			<input
				type="text"
				maxlength="80"
				placeholder="What are you working on?"
				bind:value={app.settings.task}
				onchange={() => app.saveSettings()}
			/>
		</label>
		<p class="hint muted">Press <kbd>Space</kbd> to start or pause</p>
	</section>

	<div class="stats"><StatsPanel {app} /></div>
</main>

<style>
	main {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: 320px auto 340px;
		grid-template-areas: 'settings timer stats';
		justify-content: center;
		align-items: center;
		gap: 48px;
		padding: 48px 48px 0;
	}
	.glow {
		width: 820px;
		height: 820px;
		left: 50%;
		top: -150px;
		transform: translateX(-50%);
	}
	.settings {
		grid-area: settings;
		position: relative;
	}
	.stats {
		grid-area: stats;
		position: relative;
	}
	.timer {
		grid-area: timer;
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 28px;
	}
	.short-label {
		display: none;
	}
	.controls {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.main-btn {
		width: 200px;
	}
	.task {
		height: 40px;
		width: min(360px, 100%);
		font-size: 13px;
	}
	.task:focus-within {
		border-color: var(--ink);
	}
	.task input {
		all: unset;
		flex: 1;
		min-width: 0;
		color: var(--text);
	}
	.task input::placeholder {
		color: var(--muted);
	}
	.hint {
		font-size: 12px;
		margin-top: -16px;
	}
	kbd {
		font: 500 11px var(--font-mono);
		border: 1px solid var(--border-2);
		border-radius: 6px;
		padding: 2px 6px;
	}

	@media (max-width: 1199px) {
		main {
			grid-template-columns: minmax(0, 560px);
			grid-template-areas: 'timer' 'stats' 'settings';
			gap: 20px;
			padding: 20px 20px 0;
		}
		/* The big glow is desktop-only: painting it costs seconds of main thread on throttled phones. */
		.glow {
			display: none;
		}
		.modes {
			width: 100%;
		}
	}
	@media (max-width: 520px) {
		.long-label {
			display: none;
		}
		.short-label {
			display: inline;
		}
		.timer {
			gap: 20px;
		}
		.controls {
			gap: 14px;
		}
		.main-btn {
			width: 160px;
		}
		.hint {
			display: none;
		}
	}
</style>
