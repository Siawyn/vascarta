## READ FIRST: this repo deploys to the LIVE site

vascarta.com is live and in use by the client. Any Wrangler deploy from this repo
replaces the production site immediately. (On 2026-12-07 a "test" deploy from a stale
copy put the pre-launch site back live for two days.)

- **Never deploy unless the user explicitly asks for a deploy in this session.**
  "Check that I can make changes" is not a deploy request.
- **To check access, use read-only commands only:** `npx wrangler whoami`,
  `npx wrangler deployments list`. Never `wrangler deploy`, `versions upload` or
  `rollback` as a test.
- **Before any work:** `git pull` and confirm `git status` says the branch is up to
  date with `origin/main`. If this copy is behind GitHub or the live site, stop and tell
  the user.
- **Production deploys only via `npm run deploy`.** It refuses to deploy a dirty or
  stale copy, runs the build checks, deploys, then pushes to GitHub. Never run
  `wrangler deploy` directly.
- **Client review builds only via `node scripts/deploy-preview.mjs`.** That goes to the
  separate vascarta-preview Worker on workers.dev, never to vascarta.com.
- **Never build production with `PUBLIC_NOINDEX` set.** It would de-index the live site.
- **On Windows, build from `C:\dev\vascarta` with a capital C.** A lowercase `c:\` path
  drops the stylesheets from the build.
- Content, legal pages and the Partnering page are counsel-approved. Don't change their
  wording unless the user asks.
- Secrets (POSTMARK_TOKEN, TURNSTILE_SECRET) live only in Worker secrets, never in
  the repo.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
