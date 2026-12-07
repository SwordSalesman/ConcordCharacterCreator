# Known issues, risks and cruft

> **Read when:** before fixing a bug (it may already be listed), when touching an area below, or when looking for cleanup work.
> **Key files:** the files named in each item.

These are observations from reading the code. They are not a prioritised backlog. Check that an item still applies before working on it, and **remove it from this file when it's fixed**. Fixes that affect data, functions or console rules need the maintainer's approval.

## Data integrity

- **Stale reviews.** `submitApproval` doesn't check which version of the hero the reviewer saw. If a player resubmits after the reviewer has loaded the page, the old review is applied to the new submission and clears its `changes`. The character is also read outside the transaction. *Fix idea:* send the displayed `date`, and compare it inside the transaction. (`functions/src/index.ts`, `ApprovalPanel.tsx`)
- **Email status overwrite.** After sending, `submitApproval` updates `email` without checking that the approval is still the same one. A slow email from review A can overwrite review B's email status. (`functions/src/index.ts`)
- **Leaderboard races.** `claimThrone` reads and writes the personal best outside a transaction, so concurrent claims can keep a worse time. Competing top-10 refreshes can write an older snapshot. (`functions/src/index.ts`)
- **Group writes with `undefined`.** See [groups.md](groups.md#missing-before-go-live).

## Loading and auth

- **Role readiness.** `UserContext.loading` turns false before the role has loaded, so `/approvals` can redirect a reviewer home on a slow connection. (`userContext.tsx`, `pages/approvals/index.tsx`)
- **Late responses after an account switch.** `FormContext`, `UserContext` and `GroupContext` don't ignore responses that arrive after sign-out or a switch to another account, so the previous account's data can appear. (`src/context/*`)
- **Endless spinner.** If the hero or group load throws, `setLoading(false)` never runs (there's no `try/finally`). (`formContext.tsx`, `groupContext.tsx`)
- **Failures that look like success.** `getCharacterList` and `getApprovalList` return `[]` on error, which looks like an empty database. `sendPasswordReset` swallows errors, so the modal still says the email was sent. `signInWithGoogle` only logs errors. (`use-firebase.ts`)
- **Google sign-ups get no `role`.** `UserContext` treats the missing role as 0. (`use-firebase.ts`)

## Approvals

- **CSV export is a snapshot.** `csvData` is built once on load, so reviews and archives done since then are missing until a reload. (`Approvals.tsx`)

## Herb garden

- **Animations stop after a reset.** `processedEventIdsRef` in `animationContext.tsx` is never cleared, but `RESET_GAME` restarts event ids at 1. New events are skipped as duplicates until the ids pass the old maximum. The set also grows without limit in long sessions.
- **Second leaderboard submission is blocked.** `WinScreen` stays mounted and keeps `rank` from the previous run, so after a reset and a second win the submit is refused. (`WinScreen.tsx`, `GameMain.tsx`)
- `saveGame.ts`'s header comment says only version 1 exists. `GAME_SAVE_VERSION` is 3.

## Platform gaps

- **Firestore security rules aren't in the repo**, and there is no `firestore.rules` in `firebase.json`. Nobody can review or test them here.
- **No enforced schema.** [firestore-schema.md](firebase/firestore-schema.md) is a draft derived from code.
- **No tests** for UI, Firebase access, Cloud Functions or the herb garden.
- **CI only runs for `production`.** Pushes to `development` aren't checked.

## Data upkeep

- `src/data/tables/games.ts` ends at G10 (Sept 2025). `getPrevAndNextGame()` would return `null`, but nothing calls it.
- `src/data/logs/territory-migration.txt` lists player Firebase UIDs in a public repo. They aren't secrets, but consider whether they need to be public.

## Cruft

- `package.json`: `"nme"` should be `"name"`. `gh-pages` and the `predeploy` script are legacy. `start` (`next start`) doesn't work with a static export.
- `next.config.ts` lists `@chakra-ui/react` in `optimizePackageImports`, which isn't installed.
- `@dnd-kit/core` and `@dnd-kit/dom` are imported by the herb garden but are only transitive dependencies. Add them explicitly or switch the imports.
- Leftovers from older setups: `dist/output.css` (a Tailwind v3 build output), and `public/index.html` (a Create React App template, unused by Next).
- Unused: `src/data/tables/bands.json`, `UploadGroupList` (commented out), `saveGroupApproval` / `getGroupApproval`, the `ceremonies` table and `calculateMaxCeremonies` (ceremonies are off), the `pages.hero`, `pages.approvals` and `pages.ceremonies` flags, `PATH_CEREMONIES`, role 2 (Viewer).
- `/downtime` and `/manage-downtime` are placeholder pages behind `pages.downtime`. An Excalidraw sketch link is in `manage-downtime/index.tsx`.
