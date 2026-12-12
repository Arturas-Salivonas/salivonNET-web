<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import type { IconName } from '#lib/components/icons.ts';

	// Someone has to remember, find the file, then it stalls, then it fails.
	const stages: { icon: IconName; tone?: 'warn' | 'bad' }[] = [
		{ icon: 'clock' },
		{ icon: 'doc' },
		{ icon: 'alert', tone: 'warn' },
		{ icon: 'cross', tone: 'bad' }
	];
</script>

<!-- Business automation, before the fix: a job done by hand that breaks on the way. -->
<div class="flow">
	{#each stages as stage}
		<span class="stage" class:is-warn={stage.tone === 'warn'} class:is-bad={stage.tone === 'bad'}>
			<Icon name={stage.icon} />
		</span>
	{/each}
</div>

<style>
	.flow {
		--inset: 16px;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
	}

	/* A broken line: nothing carries the job from one stage to the next. */
	.flow::before {
		content: '';
		position: absolute;
		inset: 50% var(--inset) auto;
		height: 2px;
		margin-top: -1px;
		background: repeating-linear-gradient(90deg, var(--before-shape) 0 6px, transparent 6px 12px);
	}

	.stage {
		position: relative;
		z-index: 1;
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 4px;
		background: var(--before-fill);
		box-shadow: inset 0 0 0 1.5px var(--before-shape);
		color: #77839a;
	}

	.stage.is-warn {
		box-shadow: inset 0 0 0 1.5px var(--status-warn);
		color: var(--status-warn);
	}

	.stage.is-bad {
		box-shadow: inset 0 0 0 1.5px var(--status-bad);
		color: var(--status-bad);
	}

	.stage :global(.icon) {
		width: 16px;
		height: 16px;
	}

	@media (max-width: 560px) {
		.flow {
			--inset: 13px;
		}

		.stage {
			width: 28px;
			height: 28px;
		}
	}
</style>
