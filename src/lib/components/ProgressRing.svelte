<script lang="ts">
	let { value = 0, size = 56 }: { value?: number; size?: number } = $props();

	const stroke = 5;
	const radius = $derived((size - stroke) / 2);
	const circumference = $derived(2 * Math.PI * radius);
	const offset = $derived(circumference * (1 - Math.min(Math.max(value, 0), 1)));
	const percent = $derived(Math.round(value * 100));
	const complete = $derived(value >= 1);
</script>

<div class="ring" class:complete style="--size: {size}px" role="img" aria-label="Выполнено {percent}%">
	<svg width={size} height={size} viewBox="0 0 {size} {size}">
		<circle
			class="track"
			cx={size / 2}
			cy={size / 2}
			r={radius}
			fill="none"
			stroke-width={stroke}
		/>
		<circle
			class="bar"
			cx={size / 2}
			cy={size / 2}
			r={radius}
			fill="none"
			stroke-width={stroke}
			stroke-linecap="round"
			stroke-dasharray={circumference}
			stroke-dashoffset={offset}
		/>
	</svg>
	<span class="label">{percent}<small>%</small></span>
</div>

<style>
	.ring {
		position: relative;
		display: grid;
		place-items: center;
		width: var(--size);
		height: var(--size);
		flex: none;
	}

	svg {
		transform: rotate(-90deg);
	}

	.track {
		stroke: var(--line);
	}

	.bar {
		stroke: var(--accent);
		transition:
			stroke-dashoffset 0.7s var(--ease),
			stroke 0.4s ease;
	}

	.complete .bar {
		stroke: var(--done);
	}

	.label {
		position: absolute;
		font-size: 0.72rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--text-soft);
		transition: color 0.4s ease;
	}

	.complete .label {
		color: var(--done);
	}

	/* One celebratory pulse when everything is done */
	.complete::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		border: 2px solid var(--done);
		animation: burst 1s var(--ease) 1;
	}

	@keyframes burst {
		from {
			transform: scale(0.9);
			opacity: 0.8;
		}
		to {
			transform: scale(1.7);
			opacity: 0;
		}
	}
</style>
