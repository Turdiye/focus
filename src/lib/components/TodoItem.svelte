<script lang="ts">
	import type { Todo } from '$lib/types';

	let {
		todo,
		dragging = false,
		onToggle,
		onRemove,
		onRename,
		onEditing
	}: {
		todo: Todo;
		dragging?: boolean;
		onToggle: (id: string) => void;
		onRemove: (id: string) => void;
		onRename: (id: string, text: string) => void;
		/** Lets the parent disable dragging while this row is being edited. */
		onEditing: (editing: boolean) => void;
	} = $props();

	let editing = $state(false);
	let draft = $state('');
	let input = $state<HTMLInputElement | null>(null);

	function startEdit() {
		draft = todo.text;
		editing = true;
		onEditing(true);
	}

	function commit() {
		if (!editing) return;
		editing = false;
		onEditing(false);
		if (draft.trim() && draft.trim() !== todo.text) onRename(todo.id, draft);
	}

	function onKey(event: KeyboardEvent) {
		if (event.key === 'Enter') commit();
		if (event.key === 'Escape') {
			editing = false;
			onEditing(false);
		}
	}

	// Focus and select the text as soon as the edit field appears.
	$effect(() => {
		if (editing && input) {
			input.focus();
			input.select();
		}
	});
</script>

<div class="item" class:done={todo.done} class:dragging>
	<span class="grip" aria-hidden="true">
		<svg viewBox="0 0 10 16" width="10" height="16">
			<circle cx="2" cy="3" r="1.3" /><circle cx="8" cy="3" r="1.3" />
			<circle cx="2" cy="8" r="1.3" /><circle cx="8" cy="8" r="1.3" />
			<circle cx="2" cy="13" r="1.3" /><circle cx="8" cy="13" r="1.3" />
		</svg>
	</span>

	<button
		type="button"
		class="check"
		role="checkbox"
		aria-checked={todo.done}
		aria-label={todo.done ? `Снять отметку: ${todo.text}` : `Отметить выполненным: ${todo.text}`}
		onclick={() => onToggle(todo.id)}
	>
		<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
			<path d="M4 12.5 9.5 18 20 6.5" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	</button>

	{#if editing}
		<input
			bind:this={input}
			bind:value={draft}
			class="edit"
			type="text"
			onblur={commit}
			onkeydown={onKey}
			aria-label="Изменить задачу"
		/>
	{:else}
		<button
			type="button"
			class="text"
			ondblclick={startEdit}
			onkeydown={(event) => event.key === 'Enter' && startEdit()}
			title="Двойной клик — изменить"
		>
			<span class="label">{todo.text}</span>
		</button>
	{/if}

	<button
		type="button"
		class="remove"
		aria-label="Удалить задачу «{todo.text}»"
		onclick={() => onRemove(todo.id)}
	>
		<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
			<path d="M6 6l12 12M18 6L6 18" fill="none" stroke-width="2" stroke-linecap="round" />
		</svg>
	</button>
</div>

<style>
	.item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.7rem 0.6rem 0.7rem 0.35rem;
		border-radius: 14px;
		background: transparent;
		transition:
			background 0.3s var(--ease),
			opacity 0.25s ease,
			transform 0.25s var(--ease);
	}

	.item:hover {
		background: color-mix(in srgb, var(--accent) 6%, transparent);
	}

	.item.dragging {
		opacity: 0.35;
		transform: scale(0.98);
	}

	/* --- drag grip --- */
	.grip {
		display: grid;
		place-items: center;
		width: 16px;
		color: var(--text-faint);
		opacity: 0;
		cursor: grab;
		transition: opacity 0.25s ease;
	}

	.grip svg {
		fill: currentColor;
	}

	.item:hover .grip {
		opacity: 1;
	}

	.item:active .grip {
		cursor: grabbing;
	}

	/* --- checkbox --- */
	.check {
		position: relative;
		display: grid;
		place-items: center;
		width: 22px;
		height: 22px;
		flex: none;
		border-radius: 8px;
		border: 2px solid var(--line);
		background: var(--bg-elevated);
		transition:
			border-color 0.3s var(--ease),
			background 0.3s var(--ease),
			transform 0.35s var(--ease-back);
	}

	.check:hover {
		border-color: var(--accent);
		transform: scale(1.12);
	}

	.check svg path {
		stroke: var(--accent-contrast);
		stroke-dasharray: 24;
		stroke-dashoffset: 24;
		transition: stroke-dashoffset 0.4s var(--ease) 0.05s;
	}

	.done .check {
		background: var(--done);
		border-color: var(--done);
	}

	.done .check svg path {
		stroke-dashoffset: 0;
	}

	/* One ripple ring when a task gets completed */
	.done .check::after {
		content: '';
		position: absolute;
		inset: -2px;
		border-radius: 10px;
		border: 2px solid var(--done);
		animation: ripple 0.65s var(--ease) 1;
	}

	@keyframes ripple {
		from {
			transform: scale(0.85);
			opacity: 0.9;
		}
		to {
			transform: scale(1.8);
			opacity: 0;
		}
	}

	/* --- text --- */
	.text {
		flex: 1;
		min-width: 0;
		text-align: left;
		padding: 0;
		color: var(--text);
		transition: color 0.35s var(--ease);
	}

	.label {
		position: relative;
		display: inline;
		background-image: linear-gradient(currentColor, currentColor);
		background-repeat: no-repeat;
		background-position: 0 62%;
		background-size: 0% 1.5px;
		transition: background-size 0.4s var(--ease);
		overflow-wrap: anywhere;
	}

	.done .text {
		color: var(--text-faint);
	}

	.done .label {
		background-size: 100% 1.5px;
	}

	.edit {
		flex: 1;
		min-width: 0;
		padding: 0.1rem 0.4rem;
		border: none;
		border-bottom: 2px solid var(--accent);
		background: transparent;
		outline: none;
	}

	/* --- delete --- */
	.remove {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		flex: none;
		border-radius: 9px;
		color: var(--text-faint);
		opacity: 0;
		transform: translateX(4px);
		transition:
			opacity 0.25s ease,
			transform 0.3s var(--ease),
			color 0.25s ease,
			background 0.25s ease;
	}

	.remove svg {
		stroke: currentColor;
	}

	.item:hover .remove,
	.remove:focus-visible {
		opacity: 1;
		transform: none;
	}

	.remove:hover {
		color: var(--danger);
		background: color-mix(in srgb, var(--danger) 12%, transparent);
	}

	@media (hover: none) {
		.remove,
		.grip {
			opacity: 1;
			transform: none;
		}
	}
</style>
