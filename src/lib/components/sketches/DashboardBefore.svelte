<script lang="ts">
	/** Three reports from three systems, each with its own idea of what matters. */
	const reports = [
		{ turn: '-7deg', left: '0%', top: '12%', tone: 'bad' },
		{ turn: '5deg', left: '31%', top: '30%', tone: 'warn' },
		{ turn: '-3deg', left: '63%', top: '4%', tone: 'violet' }
	] as const;

	const bars = 4;
	/** The bar each report highlights. */
	const toned = 2;
</script>

<!-- Dashboards, before the fix: the numbers are scattered across separate reports. -->
<div class="scatter">
	{#each reports as report}
		<span class="report" style:--turn={report.turn} style:left={report.left} style:top={report.top}>
			{#each { length: bars }, bar}
				<i class={bar === toned ? `is-${report.tone}` : undefined}></i>
			{/each}
		</span>
	{/each}
</div>

<style>
	.scatter {
		position: relative;
		width: 100%;
		height: 100%;
	}

	.report {
		position: absolute;
		display: flex;
		align-items: flex-end;
		gap: 3px;
		width: 37%;
		height: 64%;
		padding: 6px 5px 5px;
		border-radius: 3px;
		background: var(--before-chip);
		box-shadow: 0 0 0 1px var(--before-stage);
		rotate: var(--turn);
	}

	.report i {
		flex: 1;
		height: 46%;
		border-radius: 1.5px 1.5px 0 0;
		background: var(--before-shape);
	}

	.report i:nth-child(2) {
		height: 80%;
	}

	.report i:nth-child(3) {
		height: 28%;
	}

	.report i:nth-child(4) {
		height: 62%;
	}

	.report .is-bad {
		background: var(--status-bad);
	}

	.report .is-warn {
		background: var(--status-warn);
	}

	.report .is-violet {
		background: var(--status-violet);
	}
</style>
