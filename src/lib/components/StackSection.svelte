<script lang="ts">
	import { stack } from '#lib/content/stack.ts';
</script>

<section class="wrap section" id="stack" aria-labelledby="stack-title">
	<div class="section-head">
		<h2 id="stack-title">What I build with</h2>
		<p>Already running on one of these? I can pick it up from where it is.</p>
	</div>

	<div class="groups">
		{#each stack as group (group.label)}
			<div class="group">
				<h3>{group.label}</h3>
				<ul>
					{#each group.items as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</section>

<style>
	/* A spec sheet: six plain columns under a rule, no boxes. */
	.groups {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 24px 18px;
	}

	.group {
		position: relative;
		display: grid;
		align-content: start;
		gap: 10px;
		padding-top: 14px;
		border-top: 2px solid var(--color-line);
	}

	/* The start of each rule is picked out in the accent colour. */
	.group::before {
		content: '';
		position: absolute;
		left: 0;
		top: -2px;
		width: 26px;
		height: 2px;
		background: var(--color-accent-bright);
	}

	h3 {
		/* Room for two lines, so the lists start level whether a label wraps or not. */
		min-height: 2.5em;
		font-size: 15.5px;
		line-height: 1.25;
	}

	ul {
		display: grid;
		gap: 5px;
	}

	li {
		font-size: 15px;
		font-weight: 500;
		line-height: 1.35;
	}

	@media (max-width: 1000px) {
		.groups {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		h3 {
			min-height: 0;
		}
	}

	@media (max-width: 600px) {
		/* Phones: one row per group, the label on the left and its items in a sentence beside it. */
		.groups {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
			border-bottom: 1px solid var(--color-line);
		}

		.group {
			grid-template-columns: 8.4em minmax(0, 1fr);
			align-items: baseline;
			gap: 12px;
			padding: 12px 0;
			border-top-width: 1px;
		}

		.group::before {
			content: none;
		}

		h3 {
			font-size: 15px;
		}

		ul {
			display: flex;
			flex-wrap: wrap;
			gap: 2px 0.4em;
		}

		/* An item never breaks across two lines, and the comma stays with it. */
		li {
			font-size: 14.5px;
			white-space: nowrap;
		}

		li:not(:last-child)::after {
			content: ',';
		}
	}
</style>
