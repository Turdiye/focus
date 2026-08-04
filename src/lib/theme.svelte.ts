import { browser } from '$app/environment';
import type { Theme } from './types';

const STORAGE_KEY = 'focus.theme';

function initial(): Theme {
	if (!browser) return 'light';

	const stored = localStorage.getItem(STORAGE_KEY);
	if (stored === 'light' || stored === 'dark') return stored;

	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

class ThemeStore {
	current = $state<Theme>(initial());

	toggle() {
		this.current = this.current === 'dark' ? 'light' : 'dark';
		if (browser) {
			localStorage.setItem(STORAGE_KEY, this.current);
			document.documentElement.dataset.theme = this.current;
		}
	}

	/** Called once on mount so the <html> attribute matches the stored value. */
	sync() {
		if (browser) document.documentElement.dataset.theme = this.current;
	}
}

export const theme = new ThemeStore();
