<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	interface Props {
		/** The fixed version. This is the real content. */
		after: Snippet;
		/** Its broken twin, laid over the top. Decoration only: it is hidden from screen readers. */
		before: Snippet;
		/** Called when the opening move uncovers the "before" side, and again when it covers it. */
		onpeek?: (uncovered: boolean) => void;
	}

	let { after, before, onpeek }: Props = $props();

	/** Where the blade rests: the share of the block that is fixed. Same as `--share` below. */
	const REST = 0.8;
	const KEY_STEP = 0.06;

	const clamp = (value: number) => Math.min(1, Math.max(0, value));
	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
	const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
	/** Runs a little past the end and settles back, like something clicking into place. */
	const easeOutBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

	let root = $state<HTMLElement>();
	let overlay = $state<HTMLElement>();
	let width = $state(0);
	let height = $state(0);
	let slant = $state(44);

	/** The share of the block that is fixed: 0 is all "before", 1 is all "after". */
	let share = $state(REST);
	let dragging = $state(false);
	/** Once the visitor has moved the blade it is theirs: nothing moves it again. */
	let taken = $state(false);
	/** The handle hints that it can be dragged, until it has been. */
	let inviting = $state(false);
	let frame = 0;

	// The slant is set in CSS, and changes with the screen, so it is read back from there.
	$effect(() => {
		if (root && width) slant = parseFloat(getComputedStyle(root).getPropertyValue('--slant'));
	});

	const measured = $derived(width > 0 && height > 0);
	/** Where the foot of the blade is, in pixels from the left of the overlay. */
	const foot = $derived(share * (width + 2 * slant) - 2 * slant);
	/** The handle leans at the same angle as the blade. */
	const lean = $derived((-Math.atan((2 * slant) / height) * 180) / Math.PI);
	const percent = $derived(Math.round(share * 100));

	function take() {
		taken = true;
		inviting = false;
	}

	function grab(event: PointerEvent & { currentTarget: HTMLElement }) {
		take();
		dragging = true;
		event.currentTarget.setPointerCapture(event.pointerId);
	}

	function drag(event: PointerEvent & { currentTarget: HTMLElement }) {
		if (!overlay || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
		const box = overlay.getBoundingClientRect();
		share = clamp((event.clientX - box.left + slant) / (box.width + 2 * slant));
	}

	function nudge(event: KeyboardEvent) {
		const moves: Record<string, number> = {
			ArrowLeft: share - KEY_STEP,
			ArrowDown: share - KEY_STEP,
			ArrowRight: share + KEY_STEP,
			ArrowUp: share + KEY_STEP,
			Home: 0,
			End: 1
		};
		const to = moves[event.key];
		if (to === undefined) return;

		event.preventDefault();
		take();
		share = clamp(to);
	}

	/** Moves the blade over `ms` milliseconds. Stops at once if the visitor takes it. */
	function glide(to: number, ms: number, ease: (t: number) => number) {
		const from = share;
		const start = performance.now();

		return new Promise<void>((resolve) => {
			const step = (now: number) => {
				if (taken) return resolve();

				const t = clamp((now - start) / ms);
				share = clamp(from + (to - from) * ease(t));

				if (t < 1) frame = requestAnimationFrame(step);
				else resolve();
			};
			frame = requestAnimationFrame(step);
		});
	}

	/** On arrival the blade shows the trick once: back to "before", then fixed again. */
	async function arrive() {
		const box = root?.getBoundingClientRect();
		const onScreen = box !== undefined && box.top < innerHeight && box.bottom > 0;

		if (onScreen && !prefersReducedMotion.current) {
			await wait(900);
			await glide(0.08, 750, easeInOut);

			if (!taken) {
				onpeek?.(true);
				await wait(800);
				onpeek?.(false);
			}

			await glide(REST, 1000, easeOutBack);
		}

		inviting = !taken;
	}

	onMount(() => {
		void arrive();
		return () => cancelAnimationFrame(frame);
	});
</script>

<!--
	Two versions of the same block, split by a slanted blade the visitor can drag: broken on
	one side, fixed on the other.

	The split is drawn with `clip-path` from one number, `--share`. Its resting value is in
	the CSS, so the block is complete before any script runs; the script only moves it.
-->
<div
	class="wipe"
	class:is-dragging={dragging}
	class:is-inviting={inviting}
	bind:this={root}
	style:--share={share}
	style:--lean={measured ? `${lean.toFixed(2)}deg` : undefined}
	style:--after-tag={measured ? clamp((foot - 56) / 30).toFixed(2) : undefined}
	style:--before-tag={measured ? clamp((width - foot - 78) / 30).toFixed(2) : undefined}
>
	<div class="after">{@render after()}</div>

	<div class="overlay" bind:this={overlay} bind:clientWidth={width} bind:clientHeight={height}>
		<div class="before" aria-hidden="true">{@render before()}</div>

		<span class="glow" aria-hidden="true"></span>
		<span class="blade" aria-hidden="true"></span>
		<span class="tag is-after" aria-hidden="true">After</span>
		<span class="tag is-before" aria-hidden="true">Before</span>

		<button
			class="handle"
			type="button"
			role="slider"
			aria-label="Before and after. Drag, or use the arrow keys."
			aria-orientation="horizontal"
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={percent}
			aria-valuetext="{percent}% fixed"
			onpointerdown={grab}
			onpointermove={drag}
			onpointerup={() => (dragging = false)}
			onpointercancel={() => (dragging = false)}
			onkeydown={nudge}
		>
			<span class="arrows" aria-hidden="true">
				<svg class="icon is-left" viewBox="0 0 10 16"><path d="M8 2 2 8l6 6" /></svg>
				<svg class="icon is-right" viewBox="0 0 10 16"><path d="M2 2l6 6-6 6" /></svg>
			</span>
		</button>
	</div>
</div>

<style>
	.wipe {
		/* Half the sideways lean of the blade, from its top to its foot. */
		--slant: 44px;
		/* The overlay reaches this far past the block, to cover corner pieces floating outside it. */
		--reach: 12px;
		--share: 0.8;
		position: relative;
	}

	.wipe.is-dragging {
		user-select: none;
	}

	/*
	 * `--x` is where the blade crosses the middle of the block. Both layers work it out from
	 * `--share`, each in its own coordinates: the overlay is `--reach` bigger on every side.
	 */
	.after {
		--x: calc(
			var(--share) * (100% + 2 * var(--reach) + 2 * var(--slant)) - var(--slant) - var(--reach)
		);
		clip-path: polygon(
			calc(var(--reach) * -2) calc(var(--reach) * -1),
			calc(var(--x) + var(--slant)) calc(var(--reach) * -1),
			calc(var(--x) - var(--slant)) calc(100% + var(--reach)),
			calc(var(--reach) * -2) calc(100% + var(--reach))
		);
	}

	.overlay {
		--x: calc(var(--share) * (100% + 2 * var(--slant)) - var(--slant));
		/*
		 * The same point for the parts that travel with the blade. They are moved with
		 * `translate`, which never shifts the layout, and there a percentage would mean the
		 * part's own width: `cqw` is the overlay's.
		 */
		--travel: calc(var(--share) * (100cqw + 2 * var(--slant)) - var(--slant));
		position: absolute;
		inset: calc(var(--reach) * -1);
		container-type: inline-size;
		pointer-events: none;
	}

	.before {
		position: absolute;
		inset: 0;
		padding: var(--reach);
		clip-path: polygon(
			calc(var(--x) + var(--slant)) 0,
			100% 0,
			100% 100%,
			calc(var(--x) - var(--slant)) 100%
		);
	}

	.blade,
	.glow {
		--half: 1.5px;
		position: absolute;
		inset: 0;
		background: var(--color-accent-bright);
		clip-path: polygon(
			calc(var(--x) + var(--slant) - var(--half)) 0,
			calc(var(--x) + var(--slant) + var(--half)) 0,
			calc(var(--x) - var(--slant) + var(--half)) 100%,
			calc(var(--x) - var(--slant) - var(--half)) 100%
		);
	}

	.glow {
		--half: 9px;
		opacity: 0.2;
	}

	.handle {
		position: absolute;
		left: 0;
		top: 50%;
		display: grid;
		place-items: center;
		width: 50px;
		height: 38px;
		margin: -19px 0 0 -25px;
		padding: 0;
		border: 0;
		border-radius: 3px;
		background: var(--color-accent);
		box-shadow:
			0 0 0 3px var(--color-bg),
			0 8px 20px rgb(0 0 0 / 0.6);
		color: #ffffff;
		cursor: ew-resize;
		pointer-events: auto;
		/* A sideways drag moves the blade; an up or down one still scrolls the page. */
		touch-action: pan-y;
		/* It stops short of the edges, so it can always be reached. */
		translate: clamp(28px, var(--travel), 100cqw - 28px) 0;
		transform: skewX(var(--lean, -9deg));
		transition: background-color 0.2s;
	}

	.handle:hover,
	.is-dragging .handle {
		background: var(--color-accent-bright);
	}

	/* A ring that leaves the handle while it is inviting a drag. Hidden otherwise. */
	.handle::before {
		content: '';
		position: absolute;
		inset: 0;
		border: 2px solid var(--color-accent-bright);
		border-radius: inherit;
		opacity: 0;
		pointer-events: none;
	}

	/* The handle leans, the arrows on it stand upright. */
	.arrows {
		display: flex;
		gap: 2px;
		transform: skewX(calc(var(--lean, -9deg) * -1));
	}

	.arrows .icon {
		width: 9px;
		height: 14.5px;
		stroke-width: 2.6;
		transition: translate 0.25s ease;
	}

	.is-left {
		--away: -4px;
	}

	.is-right {
		--away: 4px;
	}

	/* Pointing at the handle, or holding it, parts the arrows. */
	:is(.handle:hover, .is-dragging .handle) .icon {
		translate: var(--away);
	}

	.tag {
		position: absolute;
		left: 0;
		top: calc(100% - 5px);
		font: 800 11px/1 var(--font-display);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		white-space: nowrap;
		transition: opacity 0.2s;
	}

	/* Each label fades out as the blade pushes it against its edge of the block. */
	.tag.is-after {
		color: var(--color-accent-bright);
		opacity: var(--after-tag, 1);
		translate: calc(var(--travel) - var(--slant) - 100% - 11px) 0;
	}

	.tag.is-before {
		color: var(--color-muted);
		opacity: var(--before-tag, 1);
		translate: calc(var(--travel) - var(--slant) + 13px) 0;
	}

	/*
	 * The invitation: every few seconds the arrows part and a ring leaves the handle, as if
	 * it had been tapped. It stops for good the first time the blade is moved.
	 */
	@media (prefers-reduced-motion: no-preference) {
		.is-inviting .icon {
			animation: part 2.6s ease-in-out infinite;
		}

		.is-inviting .handle::before {
			animation: ring 2.6s ease-out infinite;
		}
	}

	@keyframes part {
		0%,
		46%,
		100% {
			translate: 0;
		}

		16%,
		28% {
			translate: var(--away);
		}
	}

	@keyframes ring {
		0%,
		8% {
			opacity: 0;
			scale: 1;
		}

		14% {
			opacity: 0.85;
		}

		52%,
		100% {
			opacity: 0;
			scale: 1.5 1.6;
		}
	}

	/* Narrow blocks get a steeper blade, so it does not swallow a whole tile. */
	@media (max-width: 435px) {
		.wipe {
			--slant: 30px;
		}
	}
</style>
