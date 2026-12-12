<script lang="ts">
	import BeforeAfter from '#lib/components/BeforeAfter.svelte';
	import Button from '#lib/components/Button.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { answer, lead, problems, skills } from '#lib/content/hero.ts';

	// While the blade uncovers the "before" tiles on arrival, the problems in the headline light up.
	let uncovered = $state(false);
</script>

<section class="wrap hero" id="top">
	<div>
		<h1>
			{#each problems as problem (problem)}
				<span class="problem" class:is-lit={uncovered} data-lit={problem}>
					<span class="plain">{problem}</span>
				</span>
			{/each}
			<em>{answer}</em>
		</h1>

		<p class="lead">{lead}</p>

		<div class="actions">
			<Button href="#contact" variant="primary">Let's talk <Icon name="arrow" /></Button>
			<Button href="#tools">See what I've built</Button>
		</div>
	</div>

	<!--
		The headline, acted out: the four skills as they are once fixed, and behind the blade
		the same four as the mess they started as. The tiles themselves stay still.
	-->
	<BeforeAfter onpeek={(showing) => (uncovered = showing)}>
		{#snippet after()}
			<div class="tiles">
				{#each skills as skill (skill.name)}
					<a class="tile cut cut-piece" href="#tools">
						<div class="sketch demo" aria-hidden="true"><skill.demo /></div>
						<p class="name">{skill.name}</p>
						<p class="caption">
							{skill.caption}
							{#if skill.detail}<span class="sr-only">{skill.detail}</span>{/if}
						</p>
					</a>
				{/each}
			</div>
		{/snippet}

		{#snippet before()}
			<div class="tiles is-before">
				{#each skills as skill (skill.name)}
					<div class="tile cut cut-piece">
						<div class="sketch demo"><skill.before /></div>
						<!-- Drawn by CSS, so the words are in the page once. -->
						<p class="name" data-text={skill.name}></p>
						<p class="caption" data-text={skill.caption}></p>
					</div>
				{/each}
			</div>
		{/snippet}
	</BeforeAfter>
</section>

<style>
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
		gap: clamp(28px, 5vw, 64px);
		align-items: center;
		padding-block: clamp(26px, 4.2vw, 54px) clamp(30px, 3.6vw, 46px);
	}

	h1 {
		font-size: clamp(34px, 5vw, 60px);
		font-weight: 900;
		line-height: 1.02;
		letter-spacing: -0.035em;
		text-wrap: wrap;
	}

	h1 span,
	h1 em {
		display: block;
		font-style: normal;
	}

	h1 em {
		color: var(--color-accent-bright);
	}

	/*
	 * A lit line is a blue copy of the line laid over the white one, and the copy fades in.
	 * Fading `opacity` is done by the graphics card; fading `color` repaints the text on
	 * every frame, which slow phones and PageSpeed both notice. The copy is made by CSS from
	 * `data-lit`, so the words are only in the page once, and the `/ ''` keeps screen
	 * readers from reading them twice.
	 */
	h1 .problem {
		position: relative;
	}

	h1 .problem::after {
		content: attr(data-lit);
		content: attr(data-lit) / '';
		position: absolute;
		inset: 0;
		color: var(--color-accent-bright);
		opacity: 0;
		transition: opacity 0.3s ease;
		pointer-events: none;
	}

	h1 .is-lit::after {
		opacity: 1;
	}

	/*
	 * The white line fades out only at the end, once the blue copy is nearly in, so the change
	 * reads as one colour turning into the other, with no dip. Without it the white edges of
	 * the letters would show around the blue ones. Going back, the white line returns at once
	 * and the blue copy fades off it. The fade needs a real length: the graphics card cannot
	 * run a zero-length one, so the browser would fall back to repainting.
	 */
	h1 .is-lit .plain {
		opacity: 0;
		transition: opacity 0.1s linear 0.2s;
	}

	.lead {
		max-width: 24em;
		margin-top: 22px;
		font-size: clamp(18px, 1.7vw, 22px);
		font-weight: 500;
		line-height: 1.4;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 14px;
		margin-top: 28px;
	}

	.tiles {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 18px;
	}

	.tile {
		display: flex;
		flex-direction: column;
		gap: 9px;
		min-width: 0;
		padding: 12px 12px 16px;
		color: var(--panel-text);
	}

	.demo {
		display: grid;
		align-items: center;
		height: 104px;
		padding: 11px;
	}

	.name {
		padding-inline: 4px;
		color: var(--panel-ink);
		font-family: var(--font-display);
		font-size: 18px;
		font-weight: 800;
		line-height: 1.15;
		letter-spacing: -0.015em;
	}

	.caption {
		padding-inline: 4px;
		color: var(--panel-muted);
		font-size: 14.5px;
		font-weight: 600;
		line-height: 1.3;
	}

	/* The "before" twins: the same tiles with the lights off and the corner piece knocked away. */
	.is-before .tile {
		--cut-fill: var(--before-fill);
		--cut-piece: var(--status-bad);
		--cut-gap: 10px;
	}

	.is-before .demo {
		background: var(--before-stage);
	}

	.is-before .name {
		color: var(--color-text);
	}

	.is-before .caption {
		color: var(--color-muted);
	}

	.is-before [data-text]::before {
		content: attr(data-text);
	}

	@media (max-width: 980px) {
		.hero {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 560px) {
		/* Slimmer buttons, so both fit on one row on all but the narrowest phones. */
		.actions {
			gap: 12px;
		}

		.actions :global(.button) {
			flex: 1 1 auto;
			min-height: 50px;
			padding-inline: 16px;
			font-size: 15.5px;
		}

		/* The tiles stay two by two, so the blade still crosses all four. */
		.tiles {
			gap: 12px;
		}

		.tile {
			gap: 7px;
			padding: 9px 9px 13px;
		}

		.demo {
			height: 88px;
			padding: 8px;
		}

		.name {
			padding-inline: 3px;
			font-size: 15px;
		}

		.caption {
			padding-inline: 3px;
			font-size: 13px;
		}
	}

	/* The narrowest phones have no room for two columns: one tile per row, demo on the left. */
	@media (max-width: 340px) {
		.tiles {
			grid-template-columns: minmax(0, 1fr);
			gap: 14px;
		}

		.tile {
			display: grid;
			grid-template-columns: 52% minmax(0, 1fr);
			grid-template-rows: 1fr 1fr;
			gap: 5px 12px;
			padding: 10px 14px 10px 10px;
		}

		.demo {
			grid-row: span 2;
			height: 100px;
			padding: 9px;
		}

		.name {
			align-self: end;
			padding: 0;
			font-size: 17px;
		}

		.caption {
			align-self: start;
			padding: 0;
			font-size: 14px;
		}
	}
</style>
