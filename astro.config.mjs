// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Pages that shouldn't be listed for search engines (they're noindex anyway).
const NOT_IN_SITEMAP = ['/thank-you/'];

// https://astro.build/config
export default defineConfig({
	site: 'https://vascarta.com',
	trailingSlash: 'always',
	integrations: [
		sitemap({
			filter: (page) => !NOT_IN_SITEMAP.some((path) => page.endsWith(path)),
		}),
	],
	// Pages renamed during the WordPress migration. public/_redirects serves the
	// same mappings as real 301s on Cloudflare; these cover dev and other hosts.
	redirects: {
		'/research/': '/clinical-research/',
		'/media/': '/news/',
		'/media-2/': '/',
		'/blog/': '/clinical-trial-phases/',
	},
});
