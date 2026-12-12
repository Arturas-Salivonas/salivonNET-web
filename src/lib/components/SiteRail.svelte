<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import Brand from '#lib/components/Brand.svelte';
	import Button from '#lib/components/Button.svelte';
	import { sections } from '#lib/content/site.ts';
	import type { ScrollSpy } from '#lib/scroll-spy.svelte.ts';

	interface Props {
		spy: ScrollSpy;
	}

	let { spy }: Props = $props();

	let pointer = $state<HTMLElement>();
	let previous = -1;

	// The pointer stretches as it sets off for another section, like something being pulled.
	$effect(() => {
		const active = spy.active;
		const moved = previous >= 0 && active >= 0 && active !== previous;
		previous = active;

		if (moved && !prefersReducedMotion.current) {
			pointer?.animate(
				{ scale: ['1 1', '0.8 1.9', '1 1'], offset: [0, 0.3, 1] },
				{ duration: 500, easing: 'ease-out' }
			);
		}
	});
</script>

<!--
	Wide screens only: the logo, a contents list that follows the reader down the page, and
	the one call to action. Smaller screens get SiteHeader instead.
-->
<aside class="rail">
	<Brand />

	<nav
		class="contents"
		aria-label="On this page"
		style:--count={sections.length}
		style:--active={Math.max(spy.active, 0)}
		style:--fill={spy.fill}
	>
		<span class="track" aria-hidden="true"><span class="read"></span></span>
		<span class="pointer" class:is-off={spy.active < 0} bind:this={pointer} aria-hidden="true"
		></span>

		<ol>
			{#each sections as section, index (section.id)}
				<li class:is-passed={index <= spy.active}>
					<a
						href="/#{section.id}"
						class:is-active={index === spy.active}
						aria-current={index === spy.active ? 'location' : undefined}
					>
						<span class="number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
						{section.label}
					</a>
				</li>
			{/each}
		</ol>
	</nav>

	<Button href="/#contact" variant="primary" size="sm">Let's talk</Button>
</aside>

<style>
	.rail {
		display: none;
	}

	/* Keep in step with the breakpoint in styles/tokens.css. */
	@media (min-width: 1200px) {
		.rail {
			position: fixed;
			inset: 0 auto 0 0;
			z-index: 30;
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			gap: 24px;
			width: var(--rail-width);
			padding: 22px 24px 30px 30px;
			border-right: 1px solid var(--color-line);
			background: var(--color-bg);
		}
	}

	/*
	 * Every row is the same height, so the track and the pointer can be placed with
	 * arithmetic: nothing is measured.
	 */
	.contents {
		--link: 40px;
		--gap: 2px;
		--row: calc(var(--link) + var(--gap));
		--first: calc(var(--link) / 2);
		position: relative;
		padding-left: 28px;
	}

	ol {
		display: grid;
		gap: var(--gap);
	}

	li {
		position: relative;
	}

	/* A tick on the track for each section. */
	li::before {
		content: '';
		position: absolute;
		left: -24px;
		top: 50%;
		width: 5px;
		height: 5px;
		margin-top: -2.5px;
		background: var(--color-line-strong);
		transition: background-color 0.3s;
	}

	li.is-passed::before {
		background: var(--color-accent-bright);
	}

	a {
		display: flex;
		align-items: center;
		gap: 12px;
		height: var(--link);
		color: var(--color-muted);
		font-size: 16px;
		font-weight: 600;
		line-height: 1;
		transition:
			color 0.25s,
			translate 0.45s var(--ease-snap);
	}

	a:hover {
		color: var(--color-ink);
	}

	a.is-active {
		color: var(--color-ink);
		translate: 6px 0;
	}

	.number {
		color: var(--color-line-strong);
		font-family: var(--font-display);
		font-size: 12px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.06em;
		transition: color 0.25s;
	}

	a.is-active .number {
		color: var(--color-accent-bright);
	}

	.track {
		position: absolute;
		left: 5.5px;
		top: var(--first);
		width: 2px;
		height: calc((var(--count) - 1) * var(--row));
		background: var(--color-line);
	}

	/* The bright part of the track grows as the page is read. */
	.read {
		position: absolute;
		inset: 0;
		background: var(--color-accent-bright);
		transform: scaleY(var(--fill));
		transform-origin: top;
	}

	/* The pointer that jumps to the section on screen. */
	.pointer {
		position: absolute;
		left: 0;
		top: var(--first);
		z-index: 1;
		width: 13px;
		height: 14px;
		margin-top: -7px;
		background: var(--color-accent-bright);
		clip-path: polygon(0 0, 100% 50%, 0 100%);
		translate: 0 calc(var(--active) * var(--row));
		transition:
			translate 0.5s var(--ease-snap),
			opacity 0.2s;
	}

	.pointer.is-off {
		opacity: 0;
	}
</style>
