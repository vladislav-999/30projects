<script lang="ts">
	let {
		progress,
		label,
		clock,
		caption,
		ariaLabel
	}: { progress: number; label: string; clock: string; caption: string; ariaLabel: string } =
		$props();

	const SIZE = 460;
	const C = SIZE / 2;
	const R = 206;
	const CIRC = 2 * Math.PI * R;

	// 60 tick marks, every 5th one longer, like a clock face.
	const ticks = Array.from({ length: 60 }, (_, i) => {
		const a = (i / 60) * 2 * Math.PI;
		const major = i % 5 === 0;
		const r1 = 180;
		const r2 = major ? 172 : 176;
		return {
			x1: C + r1 * Math.cos(a),
			y1: C + r1 * Math.sin(a),
			x2: C + r2 * Math.cos(a),
			y2: C + r2 * Math.sin(a),
			major
		};
	});

	const offset = $derived(CIRC * (1 - progress));
	const knob = $derived.by(() => {
		const a = progress * 2 * Math.PI - Math.PI / 2;
		return { x: C + R * Math.cos(a), y: C + R * Math.sin(a) };
	});
</script>

<div class="ring">
	<svg viewBox="0 0 {SIZE} {SIZE}" role="img" aria-label={ariaLabel}>
		{#each ticks as t, i (i)}
			<line
				x1={t.x1}
				y1={t.y1}
				x2={t.x2}
				y2={t.y2}
				stroke="currentColor"
				stroke-width={t.major ? 2 : 1}
				opacity={t.major ? 0.5 : 0.25}
			/>
		{/each}
		<circle cx={C} cy={C} r={R} fill="none" class="track" stroke-width="16" />
		<!-- A wide translucent stroke instead of a CSS drop-shadow filter: same glow, far cheaper to paint. -->
		<circle
			cx={C}
			cy={C}
			r={R}
			fill="none"
			class="bar-glow"
			stroke-width="34"
			stroke-linecap="round"
			stroke-dasharray={CIRC}
			stroke-dashoffset={offset}
			transform="rotate(-90 {C} {C})"
		/>
		<circle
			cx={C}
			cy={C}
			r={R}
			fill="none"
			class="bar"
			stroke-width="16"
			stroke-linecap="round"
			stroke-dasharray={CIRC}
			stroke-dashoffset={offset}
			transform="rotate(-90 {C} {C})"
		/>
		{#if progress > 0}
			<circle cx={knob.x} cy={knob.y} r="11" class="knob" />
		{/if}
	</svg>
	<div class="center" aria-hidden="true">
		<span class="label">{label}</span>
		<span class="clock">{clock}</span>
		<span class="caption">{caption}</span>
	</div>
</div>

<style>
	.ring {
		position: relative;
		width: min(460px, 78vw);
		aspect-ratio: 1;
		color: var(--muted);
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.track {
		stroke: var(--surface-2);
	}
	:global([data-theme='light']) .track {
		stroke: var(--border);
	}
	.bar {
		stroke: var(--acc);
	}
	.bar-glow {
		stroke: var(--glow);
		opacity: 0.35;
	}
	.knob {
		fill: var(--text);
	}
	@media (prefers-reduced-motion: no-preference) {
		.bar,
		.bar-glow {
			transition: stroke-dashoffset 0.25s linear;
		}
	}
	.center {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 10px;
	}
	.clock {
		font-family: var(--font-display);
		font-size: clamp(72px, 22vw, 132px);
		line-height: 0.92;
		color: var(--text);
		font-variant-numeric: tabular-nums;
	}
	.caption {
		font-family: var(--font-mono);
		font-size: 14px;
		color: var(--muted);
	}
</style>
