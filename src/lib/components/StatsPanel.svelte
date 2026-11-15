<script lang="ts">
	import type { FocusFlow } from '#lib/focus.svelte.ts';
	import { dayKey, last7Days, streak } from '#lib/stats.ts';
	import Icon from './Icon.svelte';

	let { app }: { app: FocusFlow } = $props();

	// `app.now` changes every tick, so derive "today" from it to roll over at midnight.
	const today = $derived(new Date(dayKey(new Date(app.now)) + 'T12:00:00'));
	const days = $derived(last7Days(app.stats, today));
	const todayStats = $derived(app.stats[dayKey(today)] ?? { sessions: 0, focusMin: 0 });
	const streakDays = $derived(streak(app.stats, today));
	const maxMin = $derived(Math.max(60, ...days.map((d) => d.minutes)));
	const weekTotal = $derived(days.reduce((sum, d) => sum + d.minutes, 0));
	const dateLabel = $derived(
		today.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
	);
	const chartLabel = $derived(
		'Focus minutes, last 7 days: ' + days.map((d) => `${d.label} ${d.minutes}`).join(', ')
	);
</script>

<section class="card panel" aria-labelledby="stats-title" aria-busy={!app.ready}>
	<div class="head">
		<h2 id="stats-title" class="label">Today</h2>
		<p class="mono muted small">{dateLabel}</p>
	</div>

	{#if !app.ready}
		<div class="tiles" aria-hidden="true">
			{#each [0, 1, 2] as i (i)}<div class="tile skeleton"></div>{/each}
		</div>
		<div class="chart-skeleton skeleton" aria-hidden="true"></div>
		<p class="sr-only">Loading your stats…</p>
	{:else}
		<div class="tiles">
			<div class="tile">
				<span class="ink"><Icon name="check" size={18} /></span>
				<span class="num">{todayStats.sessions}</span>
				<span class="label tiny">Sessions</span>
			</div>
			<div class="tile">
				<span class="ink"><Icon name="clock" size={18} /></span>
				<span class="num">{Math.round(todayStats.focusMin)}</span>
				<span class="label tiny">Focus min</span>
			</div>
			<div class="tile">
				<span class="ink"><Icon name="flame" size={18} /></span>
				<span class="num">{streakDays}</span>
				<span class="label tiny">Day streak</span>
			</div>
		</div>

		<hr class="divider" />
		<div class="head">
			<h3 class="label">Last 7 days · min</h3>
			<p class="mono ink small">{weekTotal} total</p>
		</div>

		{#if weekTotal === 0}
			<div class="empty">
				<p class="title">No focus sessions yet</p>
				<p class="muted small">Finish your first 25-minute round and it will show up here.</p>
			</div>
		{:else}
			<div class="chart" role="img" aria-label={chartLabel}>
				{#each days as d (d.key)}
					<div class="col">
						<span class="val mono">{d.minutes || ''}</span>
						<div
							class="bar"
							class:zero={d.minutes === 0}
							class:today={d.isToday}
							style:height="{d.minutes === 0 ? 4 : Math.max(8, (d.minutes / maxMin) * 96)}px"
						></div>
						<span class="day mono">{d.label}</span>
					</div>
				{/each}
			</div>
		{/if}

		{#if !app.storageOk}
			<p class="error" role="alert">
				<Icon name="alert" size={16} /> Can't save to this browser (storage is full or blocked). Stats
				will reset when you close the tab.
			</p>
		{/if}
	{/if}
</section>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding: 22px;
	}
	.head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}
	.small {
		font-size: 12px;
	}
	.tiles {
		display: flex;
		gap: 8px;
	}
	.tile {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-height: 118px;
		padding: 14px;
		border-radius: 14px;
		background: var(--surface-2);
		border: 1px solid var(--border);
	}
	.num {
		font-family: var(--font-display);
		font-size: clamp(30px, 8vw, 40px);
		line-height: 0.95;
	}
	.tiny {
		font-size: 11px;
	}
	.chart {
		display: flex;
		gap: 6px;
		height: 136px;
		align-items: flex-end;
	}
	.chart-skeleton {
		height: 136px;
		border-radius: 12px;
	}
	.col {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
	}
	.bar {
		width: 100%;
		border-radius: 6px;
		background: var(--acc);
	}
	.bar.zero {
		background: var(--border);
	}
	.bar.today:not(.zero) {
		background: var(--grad);
	}
	.val {
		font-size: 10px;
		color: var(--muted);
		min-height: 12px;
	}
	.day {
		font-size: 10px;
		color: var(--muted);
	}
	.empty {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 20px;
		border: 1px dashed var(--border-2);
		border-radius: 14px;
		text-align: center;
	}
	.empty .title {
		font-weight: 600;
	}
	.error {
		display: flex;
		gap: 8px;
		align-items: flex-start;
		padding: 10px 12px;
		border-radius: 12px;
		background: var(--acc-soft);
		color: var(--text);
		font-size: 13px;
	}
</style>
