<script lang="ts">
	import '@fontsource-variable/red-hat-display';
	import '@fontsource-variable/red-hat-text';
	import '#lib/styles/global.css';

	// Resolved to their hashed build URLs, so the preload hints below always point at the real files.
	import displayFont from '@fontsource-variable/red-hat-display/files/red-hat-display-latin-wght-normal.woff2?url';
	import textFont from '@fontsource-variable/red-hat-text/files/red-hat-text-latin-wght-normal.woff2?url';

	import { onMount } from 'svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import SiteRail from '#lib/components/SiteRail.svelte';
	import { sections } from '#lib/content/site.ts';
	import { ScrollSpy } from '#lib/scroll-spy.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// One reading of the scroll position, shared by the rail and the top bar.
	const spy = new ScrollSpy(sections.map((section) => section.id));
	onMount(() => spy.watch());
</script>

<svelte:head>
	<!-- The headline and the body text both need their font before first paint. -->
	<link rel="preload" href={displayFont} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={textFont} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<a class="skip" href="#main">Skip to content</a>

<!-- Wide screens show the rail, narrower ones the header. Never both. -->
<SiteRail {spy} />
<SiteHeader {spy} />

<div class="page">
	<main id="main">
		{@render children()}
	</main>

	<SiteFooter />
</div>

<style>
	/* First stop for keyboard users: jump past the navigation. */
	.skip {
		position: absolute;
		left: 16px;
		top: -80px;
		z-index: 40;
		padding: 12px 16px;
		background: var(--color-ink);
		color: var(--color-bg);
		font-weight: 700;
	}

	.skip:focus {
		top: 12px;
	}

	/* Makes room for the rail, which is zero wide until the screen is wide enough for it. */
	.page {
		margin-left: var(--rail-width);
	}
</style>
