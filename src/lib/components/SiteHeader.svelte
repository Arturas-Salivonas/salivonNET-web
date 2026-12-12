<script lang="ts">
	import { onMount } from 'svelte';
	import { innerWidth } from 'svelte/reactivity/window';
	import Brand from '#lib/components/Brand.svelte';
	import Button from '#lib/components/Button.svelte';
	import { sections } from '#lib/content/site.ts';
	import type { ScrollSpy } from '#lib/scroll-spy.svelte.ts';

	interface Props {
		spy: ScrollSpy;
	}

	let { spy }: Props = $props();

	/** The logo leads to the first section and the button to the last, so the links are the rest. */
	const links = sections.slice(1, -1);

	let anchors = $state<HTMLAnchorElement[]>([]);
	let fontsLoaded = $state(false);
	let pill = $state<{ x: number; width: number }>();

	onMount(() => {
		document.fonts.ready.then(() => (fontsLoaded = true));
	});

	// A pill sits behind the link of the section on screen, and slides when that changes.
	$effect(() => {
		// The links change size with the window and when the real font arrives.
		void innerWidth.current;
		void fontsLoaded;

		const link = anchors[spy.active - 1];
		pill = link?.offsetWidth ? { x: link.offsetLeft, width: link.offsetWidth } : undefined;
	});
</script>

<!-- The top bar, on every screen too narrow for the rail (see SiteRail). -->
<header class="header" style:--progress={spy.progress}>
	<div class="wrap bar">
		<Brand />

		<nav
			class="nav"
			aria-label="Sections"
			style:--pill-x="{pill?.x ?? 0}px"
			style:--pill-width="{pill?.width ?? 0}px"
		>
			<span class="pill" class:is-on={pill !== undefined} aria-hidden="true"></span>
			{#each links as link, index (link.id)}
				<a href="/#{link.id}" class:is-active={index === spy.active - 1} bind:this={anchors[index]}>
					{link.label}
				</a>
			{/each}
		</nav>

		<Button href="/#contact" variant="primary" size="sm">Let's talk</Button>
	</div>

	<span class="progress" aria-hidden="true"></span>
</header>

<style>
	.header {
		position: sticky;
		top: 0;
		z-index: 30;
		border-bottom: 1px solid var(--color-line);
		background: var(--color-bg);
	}

	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		min-height: var(--header-height);
	}

	.nav {
		position: relative;
		display: flex;
		gap: 2px;
		margin-left: auto;
	}

	.nav a {
		position: relative;
		z-index: 1;
		padding: 11px 13px;
		border-radius: 3px;
		color: var(--color-muted);
		font-size: 15px;
		font-weight: 600;
		line-height: 1;
		transition: color 0.2s;
	}

	.nav a:is(:hover, .is-active) {
		color: var(--color-ink);
	}

	.pill {
		position: absolute;
		left: 0;
		top: 50%;
		width: var(--pill-width);
		height: 36px;
		margin-top: -18px;
		border-radius: 3px;
		background: var(--color-surface);
		box-shadow: inset 0 0 0 1px var(--color-line);
		opacity: 0;
		translate: var(--pill-x) 0;
		transition:
			translate 0.45s var(--ease-snap),
			width 0.45s var(--ease-snap),
			opacity 0.2s;
	}

	.pill.is-on {
		opacity: 1;
	}

	/* How far down the page the reader is, drawn along the bottom edge of the bar. */
	.progress {
		position: absolute;
		inset: auto 0 -1px;
		height: 2px;
		background: var(--color-accent-bright);
		transform: scaleX(var(--progress));
		transform-origin: left;
	}

	@media (max-width: 700px) {
		.nav {
			display: none;
		}
	}

	/* Keep in step with the breakpoint in styles/tokens.css. */
	@media (min-width: 1200px) {
		.header {
			display: none;
		}
	}
</style>
