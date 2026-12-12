<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import { audits } from '#lib/components/sketches/seo-audits.ts';
</script>

<!-- Technical SEO, before the fix: a slow page that fails every audit. -->
<div class="seo">
	<div class="speed">
		<span>Speed</span>
		<span class="meter"><span></span></span>
		<b>23</b>
	</div>

	<ul class="audits">
		{#each audits as audit}
			<li><Icon name="cross" />{audit}</li>
		{/each}
	</ul>
</div>

<style>
	.seo {
		display: grid;
		gap: 10px;
		width: 100%;
	}

	.speed {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--color-text);
		font: 800 13px/1 var(--font-display);
	}

	.meter {
		flex: 1;
		height: 8px;
		overflow: hidden;
		border-radius: 99px;
		background: var(--before-shape);
	}

	.meter span {
		display: block;
		width: 23%;
		height: 100%;
		border-radius: inherit;
		background: var(--status-bad);
	}

	.audits {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
	}

	.audits li {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		padding: 4px 7px 4px 5px;
		border-radius: 3px;
		background: var(--before-chip);
		color: var(--color-muted);
		font: 700 11.5px/1 var(--font-body);
	}

	.audits :global(.icon) {
		width: 11px;
		height: 11px;
		color: var(--status-bad);
		stroke-width: 3.6;
	}

	/* The same steps down as SeoDemo, so the two sides of the blade stay the same size. */
	@media (max-width: 560px) {
		.audits {
			gap: 4px;
		}

		.audits li {
			padding: 3px 5px 3px 4px;
			font-size: 10.5px;
		}
	}

	@media (max-width: 374px) {
		.audits {
			gap: 3px;
		}

		.audits li {
			gap: 3px;
			padding: 3px 4px 3px 3px;
			font-size: 10px;
		}

		.audits :global(.icon) {
			width: 9px;
			height: 9px;
		}
	}
</style>
