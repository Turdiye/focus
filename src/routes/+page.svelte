<script lang="ts">
	import { flip } from 'svelte/animate';
	import { fade, fly, scale } from 'svelte/transition';
	import FilterTabs from '$lib/components/FilterTabs.svelte';
	import ProgressRing from '$lib/components/ProgressRing.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import TodoItem from '$lib/components/TodoItem.svelte';
	import { todos } from '$lib/todos.svelte';
	import type { Filter } from '$lib/types';

	let draft = $state('');
	let shake = $state(false);
	let draggedId = $state<string | null>(null);
	let editingId = $state<string | null>(null);

	const counts = $derived<Record<Filter, number>>({
		all: todos.items.length,
		active: todos.remaining,
		done: todos.completed
	});

	const today = new Intl.DateTimeFormat('ru-RU', {
		weekday: 'long',
		day: 'numeric',
		month: 'long'
	}).format(new Date());

	const greeting = (() => {
		const hour = new Date().getHours();
		if (hour < 5) return 'Доброй ночи';
		if (hour < 12) return 'Доброе утро';
		if (hour < 18) return 'Добрый день';
		return 'Добрый вечер';
	})();

	function submit(event: SubmitEvent) {
		event.preventDefault();

		if (!todos.add(draft)) {
			// Empty input — nudge the field instead of silently doing nothing.
			shake = true;
			setTimeout(() => (shake = false), 450);
			return;
		}

		draft = '';
		// A brand-new task is always active; make sure it stays on screen.
		if (todos.filter === 'done') todos.filter = 'all';
	}

	function handleDragEnter(id: string) {
		if (draggedId && draggedId !== id) todos.moveTo(draggedId, id);
	}
</script>

<div class="page">
	<main class="card" in:fly={{ y: 24, duration: 600 }}>
		<header class="head">
			<div class="head-text">
				<p class="date">{today}</p>
				<h1>{greeting}</h1>
			</div>
			<div class="head-side">
				<ProgressRing value={todos.progress} />
				<ThemeToggle />
			</div>
		</header>

		<p class="summary">
			{#if todos.items.length === 0}
				Список пуст — самое время его наполнить.
			{:else if todos.remaining === 0}
				Всё выполнено. Можно закрывать ноутбук.
			{:else}
				Осталось <strong>{todos.remaining}</strong>
				{todos.remaining === 1 ? 'задача' : todos.remaining < 5 ? 'задачи' : 'задач'}
				из {todos.items.length}.
			{/if}
		</p>

		<form class="composer" class:shake onsubmit={submit}>
			<input
				bind:value={draft}
				type="text"
				placeholder="Что нужно сделать?"
				aria-label="Новая задача"
				maxlength="140"
				autocomplete="off"
			/>
			<button type="submit" class="add" aria-label="Добавить задачу">
				<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
					<path d="M12 5v14M5 12h14" fill="none" stroke-width="2.2" stroke-linecap="round" />
				</svg>
			</button>
		</form>

		<div class="toolbar">
			<FilterTabs value={todos.filter} {counts} onChange={(next) => (todos.filter = next)} />

			{#if todos.completed > 0}
				<button
					type="button"
					class="clear"
					transition:fade={{ duration: 180 }}
					onclick={() => todos.clearCompleted()}
				>
					Убрать готовые
				</button>
			{/if}
		</div>

		{#if todos.visible.length > 0}
			<ul class="list">
				{#each todos.visible as todo (todo.id)}
					<li
						class="row"
						animate:flip={{ duration: 320 }}
						in:fly={{ y: -12, duration: 300 }}
						out:scale={{ start: 0.94, duration: 220 }}
						draggable={editingId !== todo.id}
						ondragstart={() => (draggedId = todo.id)}
						ondragenter={() => handleDragEnter(todo.id)}
						ondragover={(event) => event.preventDefault()}
						ondragend={() => (draggedId = null)}
					>
						<TodoItem
							{todo}
							dragging={draggedId === todo.id}
							onToggle={(id) => todos.toggle(id)}
							onRemove={(id) => todos.remove(id)}
							onRename={(id, text) => todos.rename(id, text)}
							onEditing={(active) => (editingId = active ? todo.id : null)}
						/>
					</li>
				{/each}
			</ul>
		{:else}
			<div class="empty" in:fade={{ duration: 300 }}>
				<span class="empty-art" aria-hidden="true"></span>
				<p>
					{#if todos.filter === 'done'}
						Ещё ничего не выполнено.
					{:else if todos.filter === 'active'}
						Активных задач нет — красота.
					{:else}
						Пока пусто. Добавьте первую задачу выше.
					{/if}
				</p>
			</div>
		{/if}

		<footer class="foot">
			<span>Перетащите задачу за точки, чтобы поменять порядок</span>
			<span>Двойной клик — переименовать</span>
		</footer>
	</main>
</div>

<style>
	.page {
		display: grid;
		place-items: center;
		min-height: 100dvh;
		padding: clamp(1rem, 4vw, 3rem) 1rem;
	}

	.card {
		width: 100%;
		max-width: 620px;
		padding: clamp(1.25rem, 4vw, 2.25rem);
		border-radius: var(--radius-lg);
		border: 1px solid var(--line);
		background: var(--bg-elevated);
		box-shadow: var(--shadow-lg);
		transition:
			background 0.5s var(--ease),
			border-color 0.5s var(--ease);
	}

	/* --- header --- */
	.head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
	}

	.date {
		font-size: 0.78rem;
		text-transform: uppercase;
		letter-spacing: 0.14em;
		color: var(--text-faint);
	}

	h1 {
		margin-top: 0.35rem;
		font-size: clamp(1.6rem, 5vw, 2.1rem);
		font-weight: 600;
		letter-spacing: -0.025em;
		line-height: 1.15;
	}

	.head-side {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.summary {
		margin-top: 0.75rem;
		color: var(--text-soft);
		font-size: 0.95rem;
	}

	.summary strong {
		color: var(--accent);
		font-variant-numeric: tabular-nums;
	}

	/* --- composer --- */
	.composer {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 1.5rem;
		padding: 0.4rem 0.4rem 0.4rem 1rem;
		border-radius: 999px;
		border: 1.5px solid var(--line);
		background: var(--bg-sunken);
		transition:
			border-color 0.35s var(--ease),
			box-shadow 0.35s var(--ease),
			background 0.35s var(--ease);
	}

	.composer:focus-within {
		border-color: var(--accent);
		background: var(--bg-elevated);
		box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 14%, transparent);
	}

	.composer input {
		flex: 1;
		min-width: 0;
		border: none;
		background: transparent;
		outline: none;
		padding: 0.55rem 0;
	}

	.composer input::placeholder {
		color: var(--text-faint);
	}

	.add {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		flex: none;
		border-radius: 50%;
		background: var(--accent);
		color: var(--accent-contrast);
		transition:
			transform 0.4s var(--ease-back),
			filter 0.3s ease;
	}

	.add svg {
		stroke: currentColor;
		transition: transform 0.4s var(--ease-back);
	}

	.add:hover {
		transform: scale(1.08);
		filter: brightness(1.08);
	}

	.add:hover svg {
		transform: rotate(90deg);
	}

	.add:active {
		transform: scale(0.94);
	}

	.shake {
		animation: shake 0.42s var(--ease);
		border-color: var(--danger);
	}

	@keyframes shake {
		0%,
		100% {
			transform: translateX(0);
		}
		20% {
			transform: translateX(-7px);
		}
		45% {
			transform: translateX(6px);
		}
		70% {
			transform: translateX(-3px);
		}
	}

	/* --- toolbar --- */
	.toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		margin-top: 1.5rem;
		flex-wrap: wrap;
	}

	.clear {
		font-size: 0.82rem;
		color: var(--text-faint);
		padding: 0.35rem 0.2rem;
		position: relative;
		transition: color 0.3s ease;
	}

	.clear::after {
		content: '';
		position: absolute;
		left: 0.2rem;
		right: 0.2rem;
		bottom: 0.25rem;
		height: 1px;
		background: currentColor;
		transform: scaleX(0);
		transform-origin: right;
		transition: transform 0.35s var(--ease);
	}

	.clear:hover {
		color: var(--danger);
	}

	.clear:hover::after {
		transform: scaleX(1);
		transform-origin: left;
	}

	/* --- list --- */
	.list {
		list-style: none;
		padding: 0;
		margin: 1rem 0 0;
	}

	.row {
		list-style: none;
	}

	.row + .row {
		border-top: 1px solid color-mix(in srgb, var(--line) 60%, transparent);
	}

	/* --- empty state --- */
	.empty {
		display: grid;
		justify-items: center;
		gap: 1rem;
		padding: 3rem 1rem;
		text-align: center;
		color: var(--text-faint);
	}

	.empty-art {
		width: 64px;
		height: 64px;
		border-radius: 22px;
		border: 2px dashed var(--line);
		background: radial-gradient(
			circle at 50% 40%,
			color-mix(in srgb, var(--accent) 22%, transparent),
			transparent 70%
		);
		animation: bob 3.6s ease-in-out infinite;
	}

	@keyframes bob {
		0%,
		100% {
			transform: translateY(0) rotate(-4deg);
		}
		50% {
			transform: translateY(-10px) rotate(4deg);
		}
	}

	/* --- footer --- */
	.foot {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1.25rem;
		margin-top: 1.75rem;
		padding-top: 1rem;
		border-top: 1px solid var(--line);
		font-size: 0.75rem;
		color: var(--text-faint);
	}

	@media (max-width: 480px) {
		.head {
			flex-direction: column;
		}

		.head-side {
			align-self: flex-end;
		}
	}
</style>
