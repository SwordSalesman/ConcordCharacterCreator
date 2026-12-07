# Environments, flags, hosting and CI

> **Read when:** setting up locally, switching Firebase projects, toggling a flag, or anything about deploys and CI.
> **Key files:** `.env.dev`, `.env.prod`, `src/utils/settings.ts`, `.github/workflows/ci.yml`, `package.json` scripts, `.firebaserc`, `public/_headers`, `.claude/hooks/block-production.mjs`

## Environment files

Firebase web config comes from `NEXT_PUBLIC_*` variables in `.env` (gitignored). These values are public by design. Firebase web keys are not secrets.

```bash
npm run env:dev    # cp .env.dev .env  → dev project concordcharactercreatordev (use this by default)
npm run env:prod   # cp .env.prod .env → production project. Use only on purpose
```

| Variable                                    | Effect                                                                     |
| ------------------------------------------- | -------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_KEY`, `…_PROJECT_ID`, etc. | Firebase config used by `use-firebase.ts`                                  |
| `NEXT_PUBLIC_DEBUG_TEXT=DevMode`            | Shows the dev-only label in the header                                     |
| `NEXT_PUBLIC_MAINTENANCE_MODE=true`         | Replaces every page with the maintenance screen (`pages/maintenance.tsx`)  |
| `NEXT_PUBLIC_HERB_JUMPSTART=true`           | Herb garden starts with a lot of money and no tutorial                     |

Env vars are baked in at build time. On Cloudflare they are set in the Pages project settings, not here.

## Site settings (feature flags)

`src/utils/settings.ts` → `getSiteSettings()`, a hard-coded object read at runtime. Changing a flag needs a code change and a deploy.

| Flag                        | Value   | Effect                                                                                              |
| --------------------------- | ------- | --------------------------------------------------------------------------------------------------- |
| `pages.hero`                | `true`  | Not read anywhere                                                                                   |
| `pages.approvals`           | `true`  | Not read anywhere                                                                                   |
| `pages.groups`              | `true`  | Shows the "Submit your Group" button on the home page                                               |
| `pages.downtime`            | `false` | `/downtime` and `/manage-downtime` (empty stubs) and their links. Off = redirect home              |
| `pages.ceremonies`          | `false` | Not read. `PATH_CEREMONIES` has no page                                                             |
| `features.groupSubmissions` | `false` | Turns on the Band/Sect builders on `/groups`. See [groups.md](groups.md)                            |

## Hosting

**Cloudflare Pages** builds from git (`npm run build`, output `out/`):

| Branch        | Site                                        | Firebase project             |
| ------------- | ------------------------------------------- | ---------------------------- |
| `development` | Preview, auto-generated Cloudflare URL      | `concordcharactercreatordev` |
| `production`  | https://waystone.concordlarp.com/           | `concordcharactercreator`    |

- `public/_headers` sets immutable caching for `/_next/static/*`.
- Cloud Functions deploy separately and by hand. See [cloud-functions.md](firebase/cloud-functions.md).
- The `gh-pages` dependency and `predeploy` script are legacy. The site is not on GitHub Pages.

## Releasing

1. Work lands on `development` (directly or through a PR from a feature branch) and is checked on the preview site against dev data.
2. Open a PR from `development` to `production`. Merging deploys the live site.
3. If the release depends on function or console changes, deploy the functions to production and make the console edits (rules, `public/*` docs) first or at the same time.

Agents never push or merge to `production`, even with approval: a human does that step. A PreToolUse hook in `.claude/settings.json` blocks it for Claude Code. Don't deploy or edit production data without explicit approval.

## CI

`.github/workflows/ci.yml` runs three parallel jobs on **pushes and PRs to `production` only**: **Lint** (`npm run lint`), **Tests** (`npm test`) and **Build** (`npm run env:dev && npm run build`). It uses Node 22 and `npm ci`. It validates and never deploys. Branch rules on GitHub decide whether a failing check blocks a merge.
