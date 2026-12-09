// The only way to deploy vascarta.com (production). Refuses to ship a copy that is
// dirty, not on main, or behind GitHub; builds; checks the output; deploys; pushes.
// Run from PowerShell in C:\dev\vascarta:  npm run deploy
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const sh = (cmd) => execSync(cmd, { encoding: 'utf8' }).trim();
const run = (cmd, env = process.env) => execSync(cmd, { stdio: 'inherit', env });
const stop = (why) => {
	console.error(`\nNOT DEPLOYING: ${why}\n`);
	process.exit(1);
};

// Lowercase c:\ drops the stylesheets from the build (see AGENTS.md).
if (process.platform === 'win32' && !process.cwd().startsWith('C:')) {
	stop(`run from C:\\dev\\vascarta with a capital C (cwd is ${process.cwd()})`);
}
if (sh('git branch --show-current') !== 'main') stop('not on the main branch.');
if (sh('git status --porcelain')) stop('uncommitted changes. Commit them first.');

run('git fetch origin main');
const behind = Number(sh('git rev-list --count HEAD..origin/main'));
if (behind > 0) stop(`this copy is ${behind} commit(s) behind GitHub. Run git pull first.`);

// Production must never be noindex.
const env = { ...process.env };
delete env.PUBLIC_NOINDEX;
run('npx astro build', env);

const home = readFileSync('dist/index.html', 'utf8');
const partnering = readFileSync('dist/partnering/index.html', 'utf8');
if (!home.includes('rel="stylesheet"') || !partnering.includes('rel="stylesheet"')) {
	stop('stylesheet links missing from the build.');
}
if (home.includes('name="robots"')) stop('home page is noindex.');

run('npx --yes wrangler@4 deploy --env=""', env);
run('git push origin main');
console.log('\nDeployed to vascarta.com and pushed to GitHub.');
