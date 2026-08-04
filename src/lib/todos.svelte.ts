import { browser } from '$app/environment';
import type { Filter, Todo } from './types';

const STORAGE_KEY = 'focus.todos.v2';

function read(): Todo[] {
	if (!browser) return [];

	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return seed();

		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];

		// Drop anything that doesn't look like a todo — old or hand-edited data.
		return parsed.filter(
			(item): item is Todo =>
				!!item &&
				typeof item === 'object' &&
				typeof (item as Todo).id === 'string' &&
				typeof (item as Todo).text === 'string' &&
				typeof (item as Todo).done === 'boolean'
		);
	} catch {
		return [];
	}
}

/** First-run demo content, so the empty app isn't a blank rectangle. */
function seed(): Todo[] {
	const now = Date.now();
	return [
		{ id: crypto.randomUUID(), text: 'Заварить чай', done: true, createdAt: now - 3000 },
		{ id: crypto.randomUUID(), text: 'Прочитать 20 страниц', done: false, createdAt: now - 2000 },
		{ id: crypto.randomUUID(), text: 'Прогулка после обеда', done: false, createdAt: now - 1000 }
	];
}

/**
 * Rune-backed store. Every mutation writes straight through to localStorage,
 * so state survives a reload without any effect wiring in the component.
 */
class TodoStore {
	items = $state<Todo[]>(read());
	filter = $state<Filter>('all');

	get remaining() {
		return this.items.filter((todo) => !todo.done).length;
	}

	get completed() {
		return this.items.length - this.remaining;
	}

	/** 0–1, used by the progress ring. */
	get progress() {
		return this.items.length === 0 ? 0 : this.completed / this.items.length;
	}

	get visible() {
		if (this.filter === 'active') return this.items.filter((todo) => !todo.done);
		if (this.filter === 'done') return this.items.filter((todo) => todo.done);
		return this.items;
	}

	add(text: string) {
		const trimmed = text.trim();
		if (!trimmed) return false;

		this.items = [
			{ id: crypto.randomUUID(), text: trimmed, done: false, createdAt: Date.now() },
			...this.items
		];
		this.save();
		return true;
	}

	toggle(id: string) {
		const todo = this.items.find((item) => item.id === id);
		if (!todo) return;
		todo.done = !todo.done;
		this.save();
	}

	rename(id: string, text: string) {
		const todo = this.items.find((item) => item.id === id);
		const trimmed = text.trim();
		if (!todo || !trimmed) return;
		todo.text = trimmed;
		this.save();
	}

	remove(id: string) {
		this.items = this.items.filter((todo) => todo.id !== id);
		this.save();
	}

	clearCompleted() {
		this.items = this.items.filter((todo) => !todo.done);
		this.save();
	}

	/** Move `id` to the slot currently held by `targetId` (drag & drop reorder). */
	moveTo(id: string, targetId: string) {
		if (id === targetId) return;

		const from = this.items.findIndex((todo) => todo.id === id);
		const to = this.items.findIndex((todo) => todo.id === targetId);
		if (from === -1 || to === -1) return;

		const next = [...this.items];
		const [moved] = next.splice(from, 1);
		next.splice(to, 0, moved);
		this.items = next;
		this.save();
	}

	private save() {
		if (!browser) return;
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
		} catch {
			// Private mode / quota exceeded — the app keeps working in memory.
		}
	}
}

export const todos = new TodoStore();
