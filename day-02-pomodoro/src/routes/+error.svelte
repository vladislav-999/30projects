<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
</script>

<svelte:head>
	<title>{page.status} · FocusFlow</title>
</svelte:head>

<main>
	<div class="card box">
		<p class="code">{page.status}</p>
		<h1>{page.status === 404 ? 'This page does not exist' : 'Something went wrong'}</h1>
		<p class="muted">{page.error?.message ?? 'Please try again.'}</p>
		<a class="btn btn-primary" href={resolve('/')}>Back to the timer</a>
	</div>
</main>

<style>
	main {
		position: relative;
		z-index: 1;
		display: flex;
		justify-content: center;
		padding: 64px 20px 0;
	}
	.box {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		width: min(440px, 100%);
		padding: 40px;
		text-align: center;
	}
	.code {
		font-family: var(--font-display);
		font-size: 72px;
		line-height: 1;
		color: var(--ink);
	}
	h1 {
		font-size: 18px;
	}
	a {
		margin-top: 8px;
		text-decoration: none;
	}
</style>
