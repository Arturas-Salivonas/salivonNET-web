const clamp = (value: number) => Math.min(1, Math.max(0, value));
const round = (value: number) => Math.round(value * 10000) / 10000;

/** How far down the screen a section has to come before it counts as the one being read. */
const READING_LINE = 0.3;
/** At the foot of the page, the last sections take over this many pixels apart. */
const END_STEP = 40;

/**
 * Follows the reader down the page: which section is on screen, and how far through they are.
 * The contents rail and the top bar both draw from it.
 */
export class ScrollSpy {
	/** The section on screen, as an index into the ids. -1 on a page without those sections. */
	active = $state(-1);
	/** Progress through the sections, from 0 at the first to 1 at the last. */
	fill = $state(0);
	/** Progress down the whole page, from 0 to 1. */
	progress = $state(0);

	readonly #ids: readonly string[];
	/** The scroll position at which each section takes over. */
	#starts: number[] = [];
	#scrollLimit = 1;

	constructor(ids: readonly string[]) {
		this.#ids = ids;
	}

	/** Starts following the page. Returns the function that stops it. */
	watch(): () => void {
		let measuring = 0;
		let updating = 0;

		const remeasure = () => {
			cancelAnimationFrame(measuring);
			measuring = requestAnimationFrame(() => this.#measure());
		};

		const onScroll = () => {
			if (updating) return;
			updating = requestAnimationFrame(() => {
				updating = 0;
				this.#update();
			});
		};

		addEventListener('scroll', onScroll, { passive: true });
		addEventListener('resize', remeasure);

		// The page grows as fonts and images arrive, and changes when a tool is opened.
		const pageSize = new ResizeObserver(remeasure);
		pageSize.observe(document.body);

		this.#measure();

		return () => {
			removeEventListener('scroll', onScroll);
			removeEventListener('resize', remeasure);
			pageSize.disconnect();
			cancelAnimationFrame(measuring);
			cancelAnimationFrame(updating);
		};
	}

	#measure() {
		const root = document.documentElement;
		this.#scrollLimit = Math.max(1, root.scrollHeight - innerHeight);

		const sections = this.#ids
			.map((id) => document.getElementById(id))
			.filter((section) => section !== null);

		// The 404 page has none of the sections, so there is nothing to follow.
		if (sections.length < this.#ids.length) {
			this.#starts = [];
			this.#update();
			return;
		}

		const lead =
			(parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + innerHeight * READING_LINE;
		const starts: number[] = [];

		for (const [index, section] of sections.entries()) {
			// A section takes over when its top reaches the reading line.
			const natural = index === 0 ? 0 : section.getBoundingClientRect().top + scrollY - lead;
			// The last ones can be too short to ever get there, so they are given the end of
			// the page: the final section takes over at the very bottom.
			const latest = this.#scrollLimit - (sections.length - 1 - index) * END_STEP;
			const previous = starts.at(-1) ?? -1;

			starts.push(Math.max(Math.min(natural, latest), previous + 1));
		}

		this.#starts = starts;
		this.#update();
	}

	#update() {
		const y = scrollY;
		const starts = this.#starts;
		this.progress = round(clamp(y / this.#scrollLimit));

		if (starts.length === 0) {
			this.active = -1;
			this.fill = 0;
			return;
		}

		const index = Math.max(
			0,
			starts.findLastIndex((start) => y >= start)
		);
		const from = starts[index] ?? 0;
		const next = starts[index + 1];
		const part = next === undefined ? 0 : clamp((y - from) / (next - from));

		this.active = index;
		this.fill = round((index + part) / (starts.length - 1));
	}
}
