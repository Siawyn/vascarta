import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Fields shared by pages and posts (migrated from the WordPress export).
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

// Structured sections for the home page template (src/pages/index.astro).
const home = z.object({
	hero: z.object({ heading: z.string(), text: z.string(), actions: z.array(link) }),
	intro: z.object({ eyebrow: z.string(), heading: z.string(), text: z.string() }),
	assets: z.array(z.object({ title: z.string(), text: z.string(), link: link.optional() })),
	news: z.array(z.object({ title: z.string(), href: z.string(), type: z.string(), year: z.string() })),
	cta: z.object({ heading: z.string(), text: z.string(), action: link }),
});

const pages = defineCollection({
	loader: glob({ pattern: '*.md', base: './src/content/pages' }),
	schema: z.object({
		...base,
		type: z.literal('page'),
		home: home.optional(),
	}),
});

const posts = defineCollection({
	loader: glob({ pattern: '*.md', base: './src/content/posts' }),
	schema: ({ image }) =>
		z.object({
			...base,
			type: z.literal('post'),
			author: z.string().optional(),
			categories: z.array(z.string()).default([]),
			tags: z.array(z.string()).default([]),
			featuredImage: image().optional(),
		}),
});

export const collections = { pages, posts };
