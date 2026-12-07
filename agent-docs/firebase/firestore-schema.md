# Firestore schema (draft)

> **Read when:** reading or writing Firestore data, or changing what is stored.
> **Key files:** `src/hooks/use-firebase.ts`, `functions/src/index.ts`, `src/components/approvals/types.ts`, `src/context/formContext.tsx`, `src/context/groupContext.tsx`

> **Draft, derived from code.** Firestore does not enforce any schema, and the security rules live only in the Firebase web console. Check it against the live database, and keep this file updated when stored data changes.

Document IDs for per-player collections are the player's Firebase Auth `uid`.

## `users/{uid}`

| Field          | Type                  | Notes                                                                                                                             |
| -------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `uid`          | string                |                                                                                                                                   |
| `name`         | string                | Player name. Saved onto characters as `player`                                                                                    |
| `email`        | string                |                                                                                                                                   |
| `authProvider` | `"google" \| "email"` |                                                                                                                                   |
| `role`         | number                | 0-4, see [auth-and-roles.md](../auth-and-roles.md). Set by hand in the console. Email sign-up writes `1`. Google sign-up currently writes no `role` (verify) |

## `characters/{uid}`

A player's hero submission, one per player. Flat **summary format**: list fields are comma-separated strings. Type: `Character` in `src/components/approvals/types.ts`. Conversion rules: [saved-format.md](../hero-builder/saved-format.md).

| Field(s)                                                                                        | Type            | Notes                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `player`, `email`, `date`                                                                       | string          | Added by `saveUserForm`. `date` is the submission date (ISO; older records `YYYY-MM-DD`)                                                                                                    |
| `heroName`, `realm`, `archetype`, `grace`                                                       | string          |                                                                                                                                                                                             |
| `culturalTag`                                                                                   | string          | Required for realms with cultural tags (`src/data/tables/culturalTags.ts`), currently only Kingdom of Bordevar: `Commoner`, `Common Knight`, `Noble` or `Noble Knight`. Cleared on realm change |
| `gamesPlayed`                                                                                   | number          |                                                                                                                                                                                             |
| `warband`, `sect`                                                                               | string          | Band/sect names. `getBandMembers` queries `warband`                                                                                                                                         |
| `skills`, `spells`, `crafts`, `potions`, `ceremonies`                                           | string          | Comma-separated. `ceremonies` is always empty now                                                                                                                                           |
| `startingItem`, `backstory`, `icGoals`, `oocGoals`, `comments`                                  | string          |                                                                                                                                                                                             |
| `investment`, `invTier`, `invOption`, `invDiversify`, `invRegion`, `invTerritory`, `invDetails` | string / number | Investment choices                                                                                                                                                                          |
| `changes`                                                                                       | string \| null  | Fields changed since the last review. Cleared by `submitApproval`                                                                                                                           |

`skills` stores only the highest selected rank per name, and loading expands skills from their defined base rank. Live form arrays stay expanded for capacity checks and prerequisite removal. Other list fields are not rank-compressed.

`invDiversify` is a single resource name (for example `Bloodglass`), available only to Business and Farm investments. Older records stored ranked tiers across several resources (`Bloodglass (2), Essencite (1)`). Loading keeps the first resource without its rank, and the next save writes the single value.

## `approvals/{uid}`

Latest review of the matching `characters/{uid}`. Written only by the `submitApproval` function.

| Field     | Type                                                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `author`  | string (reviewer name)                                                                                                       |
| `date`    | ISO string                                                                                                                   |
| `comment` | string                                                                                                                       |
| `status`  | `"Approved" \| "Denied" \| "Archived"`                                                                                       |
| `email`   | `{ status: "pending" \| "sent" \| "not sent" \| "failed", sentAt: string, failedAt: string, gmailMessageId: string \| null }` |

## `bands/{uid}` and `sects/{uid}`

Group submission, keyed by the owner's uid. Type: `GroupState` in `src/context/groupContext.tsx`.

`date`, `type`, `realm`, `name`, `archetypeDetails` (shape varies by archetype), `visuals`, `history`, `oath`, `goals`, `enterprise`.

## `bandApprovals/{uid}` and `sectApprovals/{uid}`

Intended for reviews of group submissions: `date` plus the approval fields. Nothing writes or reads these yet (`saveGroupApproval` and `getGroupApproval` are unused). See [groups.md](../groups.md).

## `public/*`

Hand-edited or shared documents. Details in [console-managed-content.md](console-managed-content.md).

| Document                         | Shape                                                                                         |
| -------------------------------- | --------------------------------------------------------------------------------------------- |
| `public/alertBannerMessage`      | `{ active, title, body, linkText?, linkUrl?, variant }`                                       |
| `public/groupSubmissionMessage`  | `{ body, buttonText, buttonLink }`                                                            |
| `public/groupList`               | `{ bands: { name, realm }[], sects: { name, realm }[], date }`. Written by `saveGroupList`    |
| `public/herbGardenTop10`         | `{ entries: ThroneLeaderboardEntry[], updatedAt: ISO string }`. Cache written by `claimThrone` |

## `herbGardenScores/{uid}`

Personal-best herb garden time. Written by `claimThrone`: `{ uid, displayName, timeMs, achievedAt }`.

## Open questions

- Which of these should non-owners be able to read (rules)? Reviewer role checks are done in the console rules and in functions.
- Should `users.role` be defaulted for Google sign-ups?
- Should lists in `characters` move to real arrays?
