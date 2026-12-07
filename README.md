# Waystone

Waystone (formerly the Concord Character Creator) is the character submission site for the [Concord LARP](https://wiki.concordlarp.com/). Players build their hero in a guided wizard that applies the game's character-creation rules as they go, and the Player Support Team reviews each submission, approving it or asking for changes.

- **Live site:** https://waystone.concordlarp.com/
- **To-do board:** https://github.com/users/SwordSalesman/projects/1
- **Firebase:** [production](https://console.firebase.google.com/project/concordcharactercreator/overview) · dev project `concordcharactercreatordev`

## What's on the site

| Page           | Who                 | Purpose                                                                                             |
| -------------- | ------------------- | --------------------------------------------------------------------------------------------------- |
| `/hero`        | Players             | Build and submit a hero: realm, skills, spells, crafts, potions, investment, background             |
| `/groups`      | Players             | Band/Sect submission. Built, but currently hidden behind a feature flag (shows a form link instead) |
| `/approvals`   | Editors / Admins    | Review submissions, email players, export everything to CSV                                         |
| `/herb-garden` | Anyone who finds it | A secret idle-clicker minigame with a "Time to Throne" leaderboard                                  |

Civil Service members register to the Civil Service realm at `/hero?civilservice=true`.

## How it works

- **Frontend:** Next.js 16 (Pages Router) exported as a static site, styled with Tailwind CSS v4. The game data (skills, crafts, realms...) is TypeScript bundled into the site.
- **Firebase:** Auth (Google or email/password) and Firestore for users, heroes, reviews and groups. Firestore is called from the browser and protected by security rules, which currently live in the Firebase console.
- **Cloud Functions:** sending reviews and approval emails (through Gmail), the band member lookup, and the herb garden leaderboard. These are the only parts that run on a server.
- **Hosting:** Cloudflare Pages builds the site from git. Push to `development` for a preview site on the dev Firebase project. Merge to `production` to update the live site.

### User roles

Roles are set by hand in the Firestore console (`users/{uid}.role`): **Player** (1) can see and edit only their own submission. **Editor** (3) and **Admin** (4) can review everyone's. Viewer (2) exists but isn't used by the site yet.

## Local development

Needs Node 22 (see `.nvmrc`).

```bash
npm install
npm run env:dev      # copies .env.dev to .env (dev Firebase project). Use env:prod only on purpose
npm run dev
```

| Command                            | Does                                                                              |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| `npm run build`                    | Static export to `/out`                                                           |
| `npm run lint`                     | ESLint                                                                            |
| `npm test`                         | Vitest: the hero rules and saved-data conversions (no browser or Firebase needed) |
| `npm --prefix functions run build` | Compile the Cloud Functions                                                       |
| `npm run deploy:functions:dev`     | Deploy functions to dev (deploy to production with `:prod`, by hand)              |

GitHub Actions runs **Lint**, **Tests** and **Build** on pushes and pull requests to `production`.

## Working with AI agents

This repo is set up for AI coding agents:

- **[AGENTS.md](AGENTS.md)** is the entry point. It holds the rules that apply to every task and an index of where to find deeper knowledge. `CLAUDE.md` points to it.
- **[agent-docs/](agent-docs/)** holds the repo's own knowledge, one topic per file or folder: the hero rules and data, the saved format, Firebase and the Cloud Functions, approvals, groups, the herb garden, the stack, CI and known issues. These docs are just as useful for human developers.
- **External agent skills** (general-purpose skills from other projects, such as `ponytail`) are pinned in `skills-lock.json` and kept separate from the repo docs. Restore them with `npm run skills:install`, which installs them to `.agents/skills/` and copies them to `.claude/skills/` for Claude Code.
