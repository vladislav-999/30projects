<script lang="ts">
	let {
		checked,
		label,
		onchange,
		disabled = false
	}: {
		checked: boolean;
		label: string;
		onchange: (v: boolean) => void;
		disabled?: boolean;
	} = $props();
</script>

<button
	type="button"
	class="toggle"
	class:on={checked}
	role="switch"
	aria-checked={checked}
	aria-label={label}
	{disabled}
	onclick={() => onchange(!checked)}
></button>

<style>
	.toggle {
		flex: none;
		position: relative;
		width: 52px;
		height: 30px;
		border-radius: 999px;
		background: var(--surface-2);
		border: 1px solid var(--border-2);
		cursor: pointer;
	}
	.toggle::after {
		content: '';
		position: absolute;
		top: 3px;
		left: 3px;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: var(--muted);
	}
	.toggle.on {
		background: var(--grad);
		border-color: transparent;
	}
	.toggle.on::after {
		left: 25px;
		background: var(--on-grad);
	}
	.toggle:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	@media (prefers-reduced-motion: no-preference) {
		.toggle::after {
			transition: left 0.18s ease;
		}
	}
</style>
