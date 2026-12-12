<script lang="ts">
	import { tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';
	import { inView } from '#lib/attachments/in-view.ts';
	import Icon from '#lib/components/Icon.svelte';
	import ToolCard from '#lib/components/ToolCard.svelte';
	import { categories, tools } from '#lib/content/tools.ts';

	/** How long the mouse has to rest on a name before its tool opens. */
	const HOVER_MS = 90;

	const slug = (text: string) =>
		text
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '');

	// Every tool gets a place in one running order, group after group.
	let place = 0;
	const groups = categories.map((category) => {
		const first = place;
		const members = tools
			.filter((tool) => tool.category === category.id)
			.map((tool) => ({ tool, at: place++, id: `tool-${slug(tool.name)}` }));

		return { ...category, first, tools: members };
	});
	const count = place;
	const groupOf = (at: number) => groups.findIndex((group) => group.tools.some((t) => t.at === at));

	/** Phones, where the list becomes an accordion. Keep in step with the CSS below. */
	const phone = new MediaQuery('max-width: 760px');

	/** The open tool, by place. -1 when a phone visitor has closed them all. */
	let open = $state(0);
	/** The group on show. Only phones hide the others. */
	let group = $state(0);
	/** Until the visitor picks a tool, the list plays through them on its own. */
	let chosen = $state(false);
	let onScreen = $state(false);
	/** False until the first switch, so the tool that is open on arrival does not fade in. */
	let switched = $state(false);

	const playing = $derived(!chosen && onScreen && !phone.current && !prefersReducedMotion.current);

	let names = $state<HTMLButtonElement[]>([]);
	let resting: ReturnType<typeof setTimeout> | undefined;
	let lastPoint = '';

	function show(at: number, byVisitor = true) {
		if (byVisitor) chosen = true;
		if (at === open) return;

		open = at;
		switched = true;
		if (at >= 0) group = groupOf(at);
	}

	async function pick(at: number) {
		if (!phone.current) return show(at);

		// An accordion: tapping the open row closes it. The page is held still around the
		// tapped row, so the row above closing does not move it from under the finger.
		const row = names[at];
		if (!row) return;

		const before = row.getBoundingClientRect().top;
		show(at === open ? -1 : at);
		await tick();
		scrollBy({ top: row.getBoundingClientRect().top - before, behavior: 'instant' });
	}

	/**
	 * With a mouse, resting on a name is enough to open it. A row that slides under a still
	 * pointer while the page scrolls does not count, hence the check that the mouse moved.
	 */
	function rest(event: PointerEvent, at: number) {
		if (event.pointerType !== 'mouse' || phone.current || at === open) return;

		const point = `${event.screenX},${event.screenY}`;
		if (point === lastPoint) return;
		lastPoint = point;

		clearTimeout(resting);
		resting = setTimeout(() => show(at), HOVER_MS);
	}

	function step(event: KeyboardEvent, at: number) {
		// On a phone only the open group is on show, so the arrows stay inside it.
		const reach = phone.current
			? (groups[groupOf(at)]?.tools.map((t) => t.at) ?? [])
			: names.map((_, i) => i);
		const from = reach.indexOf(at);
		const moves: Record<string, number> = {
			ArrowDown: from + 1,
			ArrowUp: from - 1,
			Home: 0,
			End: reach.length - 1
		};

		const move = moves[event.key];
		const to = move === undefined ? undefined : reach[move];
		if (to === undefined) return;

		event.preventDefault();
		show(to);
		names[to]?.focus();
	}

	/** The bar under the open name has run out: the next tool takes its turn. */
	function turn(event: AnimationEvent) {
		if (playing && event.animationName.endsWith('countdown')) show((open + 1) % count, false);
	}

	// Back on a wide screen with every tool closed: the panel must not be left empty.
	$effect(() => {
		if (!phone.current && open < 0) open = groups[group]?.first ?? 0;
	});
</script>

<section class="wrap section" id="tools" aria-labelledby="tools-title">
	<div class="section-head">
		<h2 id="tools-title">Tools I've built</h2>
		<p>
			Need something like one of these? <a class="text-link" href="#contact">Ask me</a> and I'll demo
			it for you with dummy data.
		</p>
	</div>

	<!--
		Every tool is named in the list; one is open beside it. All fifteen cards are in the
		page and share the same space, so the section is as tall as the tallest and never jumps.
	-->
	<div
		class="explorer"
		class:is-playing={playing}
		style:--rows={count + groups.length}
		onanimationend={turn}
		{@attach inView((visible) => (onScreen = visible), { threshold: 0.3 })}
	>
		<div class="tabs" role="group" aria-label="Tool groups">
			{#each groups as item, index (item.id)}
				<button type="button" aria-pressed={index === group} onclick={() => show(item.first)}>
					{item.label} <b>{item.tools.length}</b>
				</button>
			{/each}
		</div>

		<div class="list">
			{#each groups as item, index (item.id)}
				<div class="group" class:is-current={index === group}>
					<p class="label">{item.label}</p>

					{#each item.tools as { tool, at, id } (id)}
						<div class="item" class:is-open={at === open}>
							<button
								type="button"
								class="name"
								aria-expanded={at === open}
								aria-controls={id}
								bind:this={names[at]}
								onclick={() => pick(at)}
								onpointermove={(event) => rest(event, at)}
								onpointerleave={() => clearTimeout(resting)}
								onkeydown={(event) => step(event, at)}
							>
								<span>{tool.name}</span>
								<Icon name="chevron" class="chevron" />
							</button>

							<div class="panel" {id}>
								<ToolCard {tool} live={at === open && onScreen} fresh={at === open && switched} />
							</div>
						</div>
					{/each}
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.tabs {
		display: none;
	}

	/*
	 * One grid: every label and name takes a row of the first column, and each card spans
	 * the whole second column. The groups and items are only there for meaning (and for the
	 * phone layout), so they step out of the way with `display: contents`.
	 */
	.list {
		display: grid;
		grid-template-rows: repeat(var(--rows), auto) minmax(0, 1fr);
		grid-template-columns: minmax(0, 268px) minmax(0, 1fr);
		column-gap: 22px;
	}

	.group,
	.item {
		display: contents;
	}

	.label {
		grid-column: 1;
		margin: 16px 0 6px;
		padding-left: 12px;
		color: var(--color-muted);
		font-size: 12px;
		font-weight: 700;
		line-height: 1.3;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.group:first-child .label {
		margin-top: 2px;
	}

	.name {
		position: relative;
		grid-column: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		min-height: 33px;
		padding: 0 14px 0 12px;
		border: 0;
		border-radius: 3px;
		background: none;
		color: var(--color-text);
		font: 600 15.5px/1.2 var(--font-body);
		text-align: left;
		cursor: pointer;
	}

	.name:hover {
		background: var(--color-surface);
		color: var(--color-ink);
	}

	/* A small pointer towards the card, on the open tool only. */
	.name::before {
		content: '';
		order: 2;
		flex: none;
		width: 7px;
		height: 9px;
		background: currentColor;
		clip-path: polygon(0 0, 100% 50%, 0 100%);
		opacity: 0;
	}

	.is-open .name {
		/* The cut corner again, at the size of a list row. */
		background: linear-gradient(-45deg, transparent 6.5px, var(--color-accent) 7px);
		color: var(--color-on-accent);
		font-weight: 700;
	}

	.is-open .name::before {
		opacity: 1;
	}

	/* While the tools play on their own, a line shows how long is left on this one. */
	.name::after {
		content: '';
		position: absolute;
		inset: auto 14px 4px 12px;
		height: 2px;
		background: rgb(255 255 255 / 0.6);
		transform: scaleX(0);
		transform-origin: left;
	}

	.is-playing .is-open .name::after {
		animation: countdown 6.3s linear forwards;
	}

	/* Pointing anywhere at the explorer holds the turn. */
	.is-playing:hover .name::after {
		animation-play-state: paused;
	}

	@keyframes countdown {
		to {
			transform: scaleX(1);
		}
	}

	.name :global(.chevron) {
		display: none;
	}

	.panel {
		grid-row: 1 / -1;
		grid-column: 2;
		display: grid;
		min-width: 0;
	}

	/* Still there and still taking up its space, so every card decides the height. */
	.item:not(.is-open) .panel {
		visibility: hidden;
	}

	/* Fingers need bigger rows than a mouse does. */
	@media (pointer: coarse) {
		.name {
			min-height: 40px;
		}
	}

	/* Phones: pick a group, then open one tool at a time. */
	@media (max-width: 760px) {
		.tabs {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 8px;
			margin-bottom: 12px;
		}

		.tabs button {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			gap: 8px;
			min-height: 44px;
			padding: 8px 10px;
			border: 0;
			border-radius: 3px;
			background: var(--color-surface);
			box-shadow: inset 0 0 0 1.5px var(--color-line);
			color: var(--color-text);
			font: 700 14.5px/1.2 var(--font-body);
			text-align: center;
			cursor: pointer;
		}

		.tabs b {
			color: var(--color-muted);
		}

		.tabs button[aria-pressed='true'] {
			background: var(--color-accent);
			box-shadow: none;
			color: var(--color-on-accent);
		}

		.tabs button[aria-pressed='true'] b {
			color: inherit;
		}

		.list {
			display: block;
		}

		.group {
			display: none;
		}

		.group.is-current {
			display: block;
			border-bottom: 1px solid var(--color-line);
		}

		.label {
			display: none;
		}

		.item {
			display: block;
			border-top: 1px solid var(--color-line);
		}

		.name,
		.is-open .name {
			width: 100%;
			min-height: 54px;
			padding: 0 2px;
			background: none;
			color: var(--color-ink);
			font: 800 17.5px/1.2 var(--font-display);
			letter-spacing: -0.01em;
		}

		.name::before,
		.name::after {
			content: none;
		}

		.name :global(.chevron) {
			display: block;
			color: var(--color-muted);
			transition: rotate 0.25s;
		}

		.is-open .name :global(.chevron) {
			color: var(--color-accent-bright);
			rotate: 180deg;
		}

		.panel {
			margin: 2px 0 20px;
		}

		.item:not(.is-open) .panel {
			display: none;
		}
	}
</style>
