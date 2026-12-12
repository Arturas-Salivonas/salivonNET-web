import type { Component } from 'svelte';
import AutomationBefore from '#lib/components/sketches/AutomationBefore.svelte';
import AutomationDemo from '#lib/components/sketches/AutomationDemo.svelte';
import DashboardBefore from '#lib/components/sketches/DashboardBefore.svelte';
import DashboardDemo from '#lib/components/sketches/DashboardDemo.svelte';
import InternalToolsBefore from '#lib/components/sketches/InternalToolsBefore.svelte';
import InternalToolsDemo from '#lib/components/sketches/InternalToolsDemo.svelte';
import SeoBefore from '#lib/components/sketches/SeoBefore.svelte';
import SeoDemo from '#lib/components/sketches/SeoDemo.svelte';

/** The headline: three problems, then the answer. */
export const problems = ['Slow websites.', 'Manual admin.', 'Messy data.'] as const;
export const answer = 'I fix them.';

export const lead =
	"Technical SEO, business automation, internal tools and dashboards. It's what I do, and what I love doing.";

export interface Skill {
	name: string;
	caption: string;
	/** Extra words for screen readers, where the demo shows more than the caption says. */
	detail?: string;
	/** The skill at work. */
	demo: Component;
	/** The same corner of a business before the fix. Shown on the far side of the blade. */
	before: Component;
}

export const skills: Skill[] = [
	{
		name: 'Technical SEO',
		caption: 'I go way beyond page speed.',
		detail: 'Schema, crawling, internal links and E-E-A-T too.',
		demo: SeoDemo,
		before: SeoBefore
	},
	{
		name: 'Business automation',
		caption: 'I make the boring jobs run themselves.',
		demo: AutomationDemo,
		before: AutomationBefore
	},
	{
		name: 'Internal tools',
		caption: 'Built around how your team works.',
		demo: InternalToolsDemo,
		before: InternalToolsBefore
	},
	{
		name: 'Dashboards',
		caption: 'All your numbers on one screen.',
		demo: DashboardDemo,
		before: DashboardBefore
	}
];
