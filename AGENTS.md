# AGENTS.md

The entry point for AI coding agents working in this repo. `CLAUDE.md` points here.

This file is an **index**. It holds the rules that apply to every task, then points you at the repo knowledge in [`agent-docs/`](agent-docs/).

## Before you change any code

Do these first, even for small tasks:

1. **Load the `ponytail` skill.** If it is missing, run `npm run skills:install`.
2. **Read every doc in [Where to look](#where-to-look) that matches your task.**
3. **Name the docs you read** in your first reply, so the user can check.

## Rules for every task

- **Never merge to production, or push changes to production.** Merging into the `production` branch deploys the live site. You may open a PR to `production`. A human merges it. A Claude Code hook ([`.claude/hooks/block-production.mjs`](.claude/hooks/block-production.mjs)) enforces this.
- **Never commit secrets.** The repo is public. `NEXT_PUBLIC_*` values ship to the browser. Gmail credentials are Firebase secrets only.
- **Ask first** before you deploy Cloud Functions, change Firestore console rules, edit live data, run a migration, or flip a feature flag on.
- **Keep changes scoped.** Reuse the helpers in `src/utils/` and the existing layers. Avoid broad refactors unless asked.
- **Hero rule changes go in `src/utils/form-rules.ts`**, not in pages or `FormContext`. See [hero-builder](agent-docs/hero-builder/README.md).
- **Renaming game data breaks saved heroes.** Skill, craft, potion, region and territory names are stored as strings. See [game-data](agent-docs/hero-builder/game-data.md).
- **Client checks are not security.** Firestore console rules and Cloud Functions are the real boundary. Re-check auth and role gating when you touch submission or approval code.
- **Testing:** don't run the full suite for every request. Run `npm test` for rule or saved-format changes, `npm run build` for type or UI changes, and `npm --prefix functions run build` for function changes. If unsure, ask. See [testing](agent-docs/testing.md).
- **Keep docs true.** Every doc in `agent-docs/` lists its key files. If you change those files in a way that makes the doc wrong, update the doc in the same change.

## Where to look

| If your task involves...                                                      | Read                                                                                   |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Hero wizard state, reducer, how rules reach the pages                         | [hero-builder/README.md](agent-docs/hero-builder/README.md)                            |
| A game rule: XP, prerequisites, slots, mandatory picks, investments, validity | [hero-builder/game-rules.md](agent-docs/hero-builder/game-rules.md)                    |
| Adding or editing skills, crafts, potions, realms, regions, archetypes        | [hero-builder/game-data.md](agent-docs/hero-builder/game-data.md)                      |
| How heroes are saved and loaded, legacy records, the `changes` field          | [hero-builder/saved-format.md](agent-docs/hero-builder/saved-format.md)                |
| Reviewing submissions, approval emails, CSV export                            | [approvals.md](agent-docs/approvals.md)                                                |
| Bands, Sects, the groups feature flag                                         | [groups.md](agent-docs/groups.md)                                                      |
| Sign-in, password reset, roles, route guards                                  | [auth-and-roles.md](agent-docs/auth-and-roles.md)                                      |
| Firebase client calls, the trust boundary, security rules                     | [firebase/README.md](agent-docs/firebase/README.md)                                    |
| Stored data shapes and collections                                            | [firebase/firestore-schema.md](agent-docs/firebase/firestore-schema.md)                |
| `submitApproval`, `getBandMembers`, `claimThrone`, secrets, function deploys  | [firebase/cloud-functions.md](agent-docs/firebase/cloud-functions.md)                  |
| Banner text, group-list, roles and other things edited in the Firebase console | [firebase/console-managed-content.md](agent-docs/firebase/console-managed-content.md) |
| The herb garden minigame                                                      | [herb-garden/README.md](agent-docs/herb-garden/README.md)                              |
| Framework limits, dependencies, code conventions                              | [tech-stack.md](agent-docs/tech-stack.md)                                              |
| Components, Tailwind tokens, theming, animations                              | [ui-and-styling.md](agent-docs/ui-and-styling.md)                                      |
| Env files, env flags, site settings, hosting, CI, releasing                   | [environments-and-ci.md](agent-docs/environments-and-ci.md)                            |
| Vitest setup and what is covered                                              | [testing.md](agent-docs/testing.md)                                                    |
| Known bugs, risks, cruft and TODOs                                            | [known-issues.md](agent-docs/known-issues.md)                                          |

## What this is

**Waystone** (formerly the Concord Character Creator) is the character submission site for the Concord LARP.

- Players build a **hero** in a six-tab wizard and submit it (`/hero`).
- Reviewers (Editors/Admins) approve, deny or archive submissions and can email the player (`/approvals`).
- Players can submit **groups** (Bands and Sects). Built, but switched off by a feature flag (`/groups`).
- `/herb-garden` is a secret, self-contained idle-clicker minigame.

Next.js static export on Cloudflare Pages, with Firebase Auth, Firestore and Cloud Functions. **The repo is public.**

## Commands

```bash
npm run env:dev          # Copy .env.dev to .env (dev Firebase project). Needed before dev/build
npm run dev              # Dev server
npm run build            # Static export to /out (also type-checks)
npm run lint             # ESLint
npm test                 # Vitest, one run (rules and saved-format logic only)
npm --prefix functions run build   # Compile Cloud Functions
npm run skills:install   # Restore external agent skills from skills-lock.json
```

## Repo knowledge vs external skills

The two are managed separately:

- **`agent-docs/`** is this repo's own knowledge: how Waystone works. It is tracked in git and edited by hand.
- **External skills** are general-purpose agent skills from other repos (for example `ponytail`, the Firebase skills, the Vercel React skills). They are pinned in `skills-lock.json`. `npm run skills:install` restores them into `.agents/skills/` and copies them to `.claude/skills/` for Claude Code. Both folders are gitignored. Don't edit them here and don't put repo knowledge in them.
