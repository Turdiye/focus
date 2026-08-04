<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';
	import { theme } from '$lib/theme.svelte';
	import '../app.css';

	let { children } = $props();

	// Mirror the stored theme onto <html> as soon as the app boots.
	$effect(() => {
		theme.sync();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Focus — задачи на сегодня</title>
	<meta
		name="description"
		content="Минималистичный список задач: добавляйте, отмечайте, перетаскивайте. Всё хранится в браузере."
	/>
</svelte:head>

{@render children()}
