<script lang="ts">
	import Logo from '#lib/components/Logo.svelte';
	import { site } from '#lib/content/site.ts';
</script>

<!-- The logo and company name. Root-relative, so it also leads home from the 404 page. -->
<a class="brand" href="/#top" aria-label="{site.company}, back to top">
	<Logo />
	<span>Salivon <span class="suffix">Ltd</span></span>
</a>

<style>
	.brand {
		display: flex;
		align-items: center;
		gap: 11px;
		/* A comfortable tap target on touch screens. */
		min-height: 44px;
		color: var(--color-ink);
		font-family: var(--font-display);
		font-size: 19px;
		font-weight: 800;
		letter-spacing: -0.01em;
		white-space: nowrap;
	}

	.suffix {
		color: var(--color-muted);
	}
</style>
