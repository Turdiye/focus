export interface Todo {
	id: string;
	text: string;
	done: boolean;
	createdAt: number;
}

export type Filter = 'all' | 'active' | 'done';

export type Theme = 'light' | 'dark';
