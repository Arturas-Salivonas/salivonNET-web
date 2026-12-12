<script lang="ts">
	const columns = 5;
	const rows = 4;

	/** The cells that have gone wrong, by position. */
	const faults: Record<number, { tone: 'ref' | 'bad' | 'warn'; text?: string }> = {
		7: { tone: 'ref', text: '#REF!' },
		11: { tone: 'bad' },
		13: { tone: 'warn' },
		18: { tone: 'bad' }
	};
</script>

<!-- Internal tools, before the fix: the team runs on a spreadsheet, and it is breaking. -->
<div class="sheet" style:--columns={columns}>
	{#each { length: columns * rows }, cell}
		<span class={['cell', cell < columns && 'is-head', faults[cell] && `is-${faults[cell].tone}`]}>
			{faults[cell]?.text}
		</span>
	{/each}
</div>

<style>
	.sheet {
		display: grid;
		grid-template-columns: repeat(var(--columns), 1fr);
		grid-auto-rows: 1fr;
		gap: 3px;
		width: 100%;
		height: 100%;
	}

	.cell {
		display: grid;
		place-items: center;
		min-width: 0;
		border-radius: 2px;
		background: var(--before-chip);
		color: var(--status-bad);
		font: 800 8.5px/1 var(--font-display);
	}

	.is-head {
		background: var(--before-shape);
	}

	.is-bad,
	.is-ref {
		background: rgb(229 72 77 / 0.28);
	}

	.is-warn {
		background: rgb(240 160 32 / 0.25);
	}
</style>
