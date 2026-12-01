<script lang="ts">
	import '@fontsource/anton/latin-400.css';
	import '@fontsource-variable/inter';
	import '@fontsource-variable/jetbrains-mono';
	import '../app.css';
	import { onMount } from 'svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { KEYS } from '#lib/storage.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let mode = $state<'dark' | 'light'>('dark');
	onMount(() => {
		mode = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
	});

	function setMode(next: 'dark' | 'light') {
		mode = next;
		document.documentElement.dataset.theme = next;
		try {
			localStorage.setItem(KEYS.mode, next);
		} catch {
			// Storage blocked: keep the choice for this visit only.
		}
	}
</script>

<div class="bgdots" aria-hidden="true"></div>

<header class="appbar">
	<div class="brand">
		<span class="mark" aria-hidden="true">30</span>
		<div>
			<div class="brand-name">FocusFlow</div>
			<div class="label day">Day 02 / 30</div>
		</div>
	</div>
	<div class="right">
		<span class="pill series"><span class="pill-dot"></span>30 PROJECTS IN 30 DAYS</span>
		<div class="seg" role="group" aria-label="Color theme">
			<button
				type="button"
				aria-pressed={mode === 'dark'}
				aria-label="Dark mode"
				onclick={() => setMode('dark')}><Icon name="moon" size={16} /></button
			>
			<button
				type="button"
				aria-pressed={mode === 'light'}
				aria-label="Light mode"
				onclick={() => setMode('light')}><Icon name="sun" size={16} /></button
			>
		</div>
	</div>
</header>

{@render children()}

<footer>
	<span class="pill"><span class="pill-dot"></span>Day 02 / 30 · built by @vladislav_io</span>
</footer>

<style>
	.appbar {
		position: relative;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 76px;
		padding: 0 48px;
		border-bottom: 1px solid var(--border);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.mark {
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border-radius: 11px;
		background: var(--grad);
		color: var(--on-grad);
		font-family: var(--font-display);
		font-size: 16px;
	}
	.brand-name {
		font-weight: 700;
		font-size: 17px;
		letter-spacing: -0.01em;
	}
	.day {
		font-size: 11px;
	}
	.right {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.seg button {
		padding: 0;
	}
	footer {
		position: relative;
		z-index: 1;
		display: flex;
		justify-content: center;
		padding: 32px 20px;
	}
	@media (max-width: 767px) {
		.appbar {
			height: 64px;
			padding: 0 20px;
		}
		.mark {
			width: 34px;
			height: 34px;
			font-size: 14px;
			border-radius: 10px;
		}
		.series {
			display: none;
		}
	}
</style>
