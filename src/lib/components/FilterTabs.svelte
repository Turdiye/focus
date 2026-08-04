<script lang="ts">
	import type { Filter } from '$lib/types';

	let {
		value,
		counts,
		onChange
	}: {
		value: Filter;
		counts: Record<Filter, number>;
		onChange: (filter: Filter) => void;
	} = $props();

	const tabs: { id: Filter; label: string }[] = [
		{ id: 'all', label: 'Все' },
		{ id: 'active', label: 'Активные' },
		{ id: 'done', label: 'Готовые' }
	];

	const index = $derived(tabs.findIndex((tab) => tab.id === value));
</script>

<div class="tabs" style="--count: {tabs.length}; --index: {index}" role="tablist" aria-label="Фильтр задач">
	<span class="pill" aria-hidden="true"></span>

	{#each tabs as tab (tab.id)}
		<button
			type="button"
			role="tab"
			aria-selected={value === tab.id}
			class="tab"
			class:active={value === tab.id}
			onclick={() => onChange(tab.id)}
		>
			{tab.label}
			<small>{counts[tab.id]}</small>
		</button>
	{/each}
</div>

<style>
	.tabs {
		position: relative;
		display: grid;
		grid-template-columns: repeat(var(--count), 1fr);
		/* No gap: the sliding pill assumes columns are exactly 100% of its width */
		gap: 0;
		padding: 4px;
		border-radius: 999px;
		background: var(--bg-sunken);
		border: 1px solid var(--line);
	}

	/* Single pill that slides to the selected tab */
	.pill {
		position: absolute;
		top: 4px;
		bottom: 4px;
		left: 4px;
		width: calc((100% - 8px) / var(--count));
		border-radius: 999px;
		background: var(--bg-elevated);
		box-shadow: var(--shadow-sm);
		transform: translateX(calc(var(--index) * 100%));
		transition: transform 0.45s var(--ease-back);
	}

	.tab {
		position: relative;
		z-index: 1;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		padding: 0.45rem 0.9rem;
		border-radius: 999px;
		font-size: 0.85rem;
		font-weight: 500;
		color: var(--text-soft);
		white-space: nowrap;
		transition: color 0.3s var(--ease);
	}

	.tab:hover {
		color: var(--text);
	}

	.tab.active {
		color: var(--text);
	}

	small {
		display: inline-grid;
		place-items: center;
		min-width: 1.35rem;
		height: 1.35rem;
		padding: 0 0.3rem;
		border-radius: 999px;
		background: color-mix(in srgb, var(--text) 8%, transparent);
		font-size: 0.68rem;
		font-variant-numeric: tabular-nums;
		transition:
			background 0.3s var(--ease),
			color 0.3s var(--ease);
	}

	.tab.active small {
		background: var(--accent);
		color: var(--accent-contrast);
	}

	@media (max-width: 420px) {
		.tab {
			padding: 0.45rem 0.5rem;
			font-size: 0.8rem;
		}
	}
</style>
