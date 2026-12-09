// Builds a noindex review copy of the site into dist-preview/ and deploys it to
// the separate "vascarta-preview" Worker on workers.dev. The live site (dist/,
// vascarta.com) is never touched. Run from PowerShell in C:\dev\vascarta
// (capital C: see the drive-letter CSS bug) with:  node scripts/deploy-preview.mjs
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const OUT = 'dist-preview';
const run = (cmd, env = {}) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } });

run(`npx astro build --outDir ${OUT}`, { PUBLIC_NOINDEX: 'true' });

// Same checks as a production deploy, plus: every page must be noindex.
const home = readFileSync(`${OUT}/index.html`, 'utf8');
const partnering = readFileSync(`${OUT}/partnering/index.html`, 'utf8');
if (!home.includes('rel="stylesheet"') || !partnering.includes('rel="stylesheet"')) {
	throw new Error('Stylesheet links missing (build from C:\\, not c:\\). Not deploying.');
}
if (!home.includes('name="robots" content="noindex"')) {
	throw new Error('Preview build is not noindex. Not deploying.');
}
// Keep crawlers out entirely, and don't advertise the live sitemap from here.
writeFileSync(`${OUT}/robots.txt`, 'User-agent: *\nDisallow: /\n');

run('npx --yes wrangler@4 deploy --env preview');
