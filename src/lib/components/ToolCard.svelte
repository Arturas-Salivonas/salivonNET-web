<script lang="ts">
	import type { Tool } from '#lib/content/tools.ts';

	interface Props {
		tool: Tool;
		/** Plays the sketch. */
		live?: boolean;
		/** Set when the card has just been switched to, so its contents fade in. */
		fresh?: boolean;
	}

	let { tool, live = false, fresh = false }: Props = $props();
</script>

<!--
	A tool, presented as a product: the animated sketch on top, and under it what it is, what
	the business gets and who else it suits.
-->
<article class="tool cut cut-piece sketch-host" class:is-live={live} class:is-fresh={fresh}>
	<div class="visual" aria-hidden="true">
		<div class="sketch stage"><tool.sketch /></div>
	</div>

	<div class="body">
		<p class="result">{tool.result}</p>
		<h3>{tool.name}</h3>
		<p class="pitch">{tool.pitch}</p>

		<ul class="points">
			{#each tool.points as point (point.benefit)}
				<li><b>{point.benefit}</b> {point.how}</li>
			{/each}
		</ul>

		<p class="fit"><span>I'd build this for</span>{tool.fit}</p>
	</div>
</article>

<style>
	/* The card answers to its own width, not the screen's: see the container query below. */
	.tool {
		--cut: 16px;
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
		grid-template-columns: minmax(0, 1fr);
		padding: 12px;
		color: var(--panel-text);
		container-type: inline-size;
	}

	/* The sketch keeps its own 16:9 shape and sits in the middle of a full-width band. */
	.visual {
		display: grid;
		align-items: center;
		justify-items: center;
		padding: 18px;
		border-radius: 3px;
		background: var(--panel-stage);
	}

	.stage {
		width: 100%;
		max-width: 460px;
		aspect-ratio: 16 / 9;
	}

	.body {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 20px 14px 12px;
	}

	.result {
		color: var(--panel-accent);
		font-size: 12.5px;
		font-weight: 700;
		line-height: 1.3;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	h3 {
		color: var(--panel-ink);
		font-size: clamp(21px, 2.2vw, 25px);
	}

	.pitch {
		max-width: 40em;
		color: var(--panel-ink);
		font-size: 16px;
		font-weight: 500;
		line-height: 1.45;
	}

	.points {
		display: grid;
		gap: 9px;
		margin-block: 12px 20px;
	}

	.points li {
		position: relative;
		padding-left: 18px;
		font-size: 15px;
		line-height: 1.45;
	}

	/* A small delta, like the logo, instead of a bullet. */
	.points li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.42em;
		width: 9px;
		height: 8px;
		background: var(--color-accent);
		clip-path: polygon(50% 0, 100% 100%, 0 100%);
	}

	.points b {
		color: var(--panel-ink);
		font-weight: 700;
	}

	/* Pinned to the bottom, so it sits in the same place whichever tool is open. */
	.fit {
		margin-top: auto;
		padding-top: 14px;
		border-top: 1px solid var(--panel-line);
		color: var(--panel-ink);
		font-size: 15px;
		font-weight: 600;
		line-height: 1.4;
	}

	.fit span {
		display: block;
		margin-bottom: 2px;
		color: var(--panel-muted);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	/* A wide card puts the three points beside the pitch, which keeps it short. */
	@container (min-width: 600px) {
		.body {
			display: grid;
			grid-template-rows: auto auto auto minmax(0, 1fr);
			grid-template-columns: minmax(0, 0.82fr) minmax(0, 1fr);
			gap: 6px clamp(20px, 4cqw, 40px);
			padding: 22px 20px 16px;
		}

		.points {
			grid-row: 1 / -1;
			grid-column: 2;
			align-content: start;
			margin-block: 2px 0;
		}

		.fit {
			align-self: end;
			margin-top: 12px;
		}
	}

	/* Switching tools: the card stays put, its contents fade in and the corner piece lands. */
	@media (prefers-reduced-motion: no-preference) {
		.is-fresh > * {
			animation: appear 0.26s ease both;
		}

		.is-fresh::after {
			animation: land 0.5s var(--ease-snap) 0.1s both;
		}
	}

	@keyframes appear {
		from {
			opacity: 0;
		}
	}

	@keyframes land {
		from {
			transform: translate(9px, 9px);
		}
	}

	/* Phones: the sketch fills the card, and the row that opened it already carries the name. */
	@media (max-width: 760px) {
		.visual {
			padding: 0;
		}

		.stage {
			max-width: none;
		}

		.body {
			padding: 14px 6px 8px;
		}

		h3 {
			display: none;
		}
	}

	@media (max-width: 560px) {
		.pitch,
		.points li,
		.fit {
			font-size: 15px;
		}
	}
</style>
