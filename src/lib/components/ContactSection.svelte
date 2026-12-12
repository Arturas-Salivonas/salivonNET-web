<script lang="ts">
	import { inView } from '#lib/attachments/in-view.ts';
	import Button from '#lib/components/Button.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { availability, steps } from '#lib/content/contact.ts';
	import { site } from '#lib/content/site.ts';

	const COPIED_MS = 1800;

	// Once the block has been seen, its corner piece clicks into place.
	let seen = $state(false);
	let copied = $state(false);
	let emailText = $state<HTMLElement>();

	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(site.email);
			copied = true;
			setTimeout(() => (copied = false), COPIED_MS);
		} catch {
			// No clipboard access (older browser or blocked): select the address so it can be copied by hand.
			if (emailText) window.getSelection()?.selectAllChildren(emailText);
		}
	}
</script>

<section class="wrap section contact" id="contact" aria-labelledby="contact-title">
	<div
		class="panel cut cut-piece"
		class:is-live={seen}
		{@attach inView((visible) => (seen ||= visible), { threshold: 0.35 })}
	>
		<div>
			<h2 id="contact-title">Got something slow, manual or messy?</h2>

			<div class="actions">
				<Button href="mailto:{site.email}" variant="primary" surface="accent">
					<Icon name="mail" />
					<span bind:this={emailText}>{site.email}</span>
				</Button>
				<Button surface="accent" onclick={copyEmail}>
					<Icon name="copy" />
					<span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
				</Button>
				{#each site.socials as social (social.href)}
					<Button href={social.href} surface="accent" target="_blank" rel="noopener">
						{social.label}
						<span class="sr-only">(opens in a new tab)</span>
					</Button>
				{/each}
			</div>

			<p class="availability">{availability}</p>
		</div>

		<ol class="steps">
			{#each steps as step, index (step.title)}
				<li>
					<span class="number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
					<div>
						<h3>{step.title}</h3>
						<p>{step.detail}</p>
					</div>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	.contact {
		padding-top: clamp(8px, 2vw, 24px);
	}

	/* The ask and the ways to reach me on the left, how it goes on the right. */
	.panel {
		--cut: 20px;
		--cut-fill: var(--color-accent);
		--cut-piece: var(--color-accent-bright);
		/* A bigger piece that takes a beat longer, so you see it land. */
		--cut-gap: 9px;
		--cut-speed: 0.5s;
		--cut-delay: 0.25s;
		display: grid;
		grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
		align-items: center;
		gap: clamp(24px, 4vw, 56px);
		padding: clamp(24px, 3.6vw, 46px);
		border-radius: 5px;
		color: #ffffff;
	}

	.panel :global(:focus-visible) {
		outline-color: #ffffff;
	}

	h2 {
		max-width: 13em;
		color: #ffffff;
		font-size: clamp(28px, 3.3vw, 42px);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 26px;
	}

	.availability {
		margin-top: 18px;
		font-size: 15px;
		font-weight: 500;
	}

	.steps li {
		display: grid;
		grid-template-columns: 70px minmax(0, 1fr);
		align-items: center;
		column-gap: 14px;
		padding-block: 16px;
		border-top: 2px solid rgb(255 255 255 / 0.4);
	}

	.steps li:last-child {
		border-bottom: 2px solid rgb(255 255 255 / 0.4);
	}

	.number {
		font-family: var(--font-display);
		font-size: 44px;
		font-weight: 900;
		line-height: 1;
		letter-spacing: -0.04em;
	}

	/* Outlined numerals where the browser can draw them, solid ones everywhere else. */
	@supports (-webkit-text-stroke: 1px #ffffff) {
		.number {
			color: transparent;
			-webkit-text-stroke: 2px #ffffff;
		}
	}

	h3 {
		color: #ffffff;
		font-size: 19px;
	}

	.steps p {
		margin-top: 3px;
		font-size: 15.5px;
		font-weight: 500;
		line-height: 1.4;
	}

	@media (max-width: 900px) {
		.panel {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 560px) {
		/* Email and copy each take a full row; the two profile links share the last one. */
		.actions {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.actions :global(.button:nth-child(-n + 2)) {
			grid-column: 1 / -1;
		}

		.steps li {
			grid-template-columns: 60px minmax(0, 1fr);
		}

		.number {
			font-size: 38px;
		}
	}
</style>
