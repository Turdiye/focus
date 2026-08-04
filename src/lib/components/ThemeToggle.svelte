<script lang="ts">
	import { theme } from '$lib/theme.svelte';

	const dark = $derived(theme.current === 'dark');
</script>

<button
	type="button"
	class="toggle"
	class:dark
	onclick={() => theme.toggle()}
	aria-pressed={dark}
	aria-label={dark ? 'Включить светлую тему' : 'Включить тёмную тему'}
	title={dark ? 'Светлая тема' : 'Тёмная тема'}
>
	<span class="orb">
		<span class="crater c1"></span>
		<span class="crater c2"></span>
	</span>
	<span class="rays" aria-hidden="true">
		{#each Array(8) as _, index (index)}
			<i style="--i: {index}"></i>
		{/each}
	</span>
</button>

<style>
	.toggle {
		position: relative;
		display: grid;
		place-items: center;
		width: 42px;
		height: 42px;
		border-radius: 50%;
		border: 1px solid var(--line);
		background: var(--bg-elevated);
		transition:
			background 0.4s var(--ease),
			border-color 0.4s var(--ease),
			transform 0.4s var(--ease-back);
	}

	.toggle:hover {
		transform: scale(1.08) rotate(12deg);
		border-color: var(--accent);
	}

	.orb {
		position: relative;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: var(--accent);
		transition:
			background 0.45s var(--ease),
			box-shadow 0.45s var(--ease),
			transform 0.6s var(--ease-back);
		overflow: hidden;
	}

	/* Sun → moon: an inset shadow bites a crescent out of the orb */
	.dark .orb {
		background: var(--text);
		box-shadow: inset -5px -3px 0 0 var(--bg-elevated);
		transform: rotate(-28deg) scale(1.05);
	}

	.crater {
		position: absolute;
		border-radius: 50%;
		background: var(--bg-elevated);
		opacity: 0;
		transition: opacity 0.4s ease 0.15s;
	}

	.c1 {
		width: 4px;
		height: 4px;
		top: 3px;
		left: 3px;
	}

	.c2 {
		width: 2.5px;
		height: 2.5px;
		bottom: 4px;
		left: 6px;
	}

	.dark .crater {
		opacity: 0.35;
	}

	.rays {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
	}

	.rays i {
		position: absolute;
		width: 2px;
		height: 4px;
		border-radius: 2px;
		background: var(--accent);
		transform: rotate(calc(var(--i) * 45deg)) translateY(-13px);
		transform-origin: center;
		opacity: 1;
		transition:
			opacity 0.35s var(--ease),
			transform 0.5s var(--ease);
		transition-delay: calc(var(--i) * 18ms);
	}

	.dark .rays i {
		opacity: 0;
		transform: rotate(calc(var(--i) * 45deg)) translateY(-6px);
	}
</style>
