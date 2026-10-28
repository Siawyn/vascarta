// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://vascarta.com',
	trailingSlash: 'always',
	// Pages renamed during the WordPress migration. public/_redirects serves the
	// same mappings as real 301s on Cloudflare; these cover dev and other hosts.
	redirects: {
		'/research/': '/clinical-research/',
		'/media/': '/news/',
		'/media-2/': '/',
		'/blog/': '/clinical-trial-phases/',
	},
});
