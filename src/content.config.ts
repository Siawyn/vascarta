import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Fields migrated from the WordPress export.
const base = {
	title: z.string(),
	slug: z.string(),
	url: z.string().url(),
	wpId: z.number().optional(),
	wpSlug: z.string().optional(),
	date: z.string(),
	modified: z.string(),
	seoTitle: z.string().optional(),
	seoDescription: z.string().optional(),
};

const link = z.object({ label: z.string(), href: z.string() });

// Coloured call-to-action row (src/components/CtaBand.astro).
const cta = z.object({
	/** Anchor id, so other pages can link straight to the row. */
	id: z.string().optional(),
	heading: z.string(),
	text: z.string(),
	actions: z.array(link).min(1),
});

// Structured sections for the home page template (src/pages/index.astro).
const home = z.object({
	hero: z.object({ heading: z.string(), text: z.string(), actions: z.array(link) }),
	intro: z.object({ eyebrow: z.string(), heading: z.string(), text: z.string() }),
	assets: z.array(z.object({ title: z.string(), text: z.string(), link: link.optional() })),
	news: z.array(z.object({ title: z.string(), href: z.string(), type: z.string(), year: z.string() })),
	cta,
});

const pages = defineCollection({
	loader: glob({ pattern: '*.md', base: './src/content/pages' }),
	schema: z.object({
		...base,
		type: z.literal('page'),
		home: home.optional(),
		/** "On this page" jump links shown above the content (hrefs are #heading-ids). */
		toc: z.array(link).optional(),
		/** Highlighted call-to-action row after the content. */
		cta: cta.optional(),
		/** Show the contact form (src/components/ContactForm.astro) after the content. */
		contactForm: z.boolean().optional(),
		/** Show a "Print this page" button above the content (for handouts). */
		print: z.boolean().optional(),
	}),
});


export const collections = { pages };
