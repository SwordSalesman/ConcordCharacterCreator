# Cloud Functions

> **Read when:** changing a callable, the approval email, the leaderboard, function secrets, or deploying functions.
> **Key files:** `functions/src/index.ts`, `functions/package.json`, `firebase.json`, `src/hooks/use-firebase.ts` (the wrappers)

Firebase Functions v2 `onCall` callables, written in TypeScript in `functions/src/index.ts` and compiled to `functions/lib/` (gitignored). Global `maxInstances: 2`.

## Functions

| Function         | Caller                                                       | Input                                        | Does                                                                                                                                         |
| ---------------- | ------------------------------------------------------------ | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `submitApproval` | Reviewers (`users.role >= 3`)                                | `{ subjectUid, status, comment, sendEmail }` | Checks the role and the character, writes `approvals/{uid}` and sets `characters/{uid}.changes = null` in a transaction, then optionally emails the player |
| `getBandMembers` | Band owner (`auth.uid === bandId`) or a reviewer             | `{ bandId }`                                 | Returns `{ id, player, heroName }[]` for characters whose `warband` equals the band's `name`                                                  |
| `claimThrone`    | Any signed-in user (herb garden win)                         | `{ timeMs }` (≥ 30 000)                      | Keeps a personal best in `herbGardenScores/{uid}`, works out the rank, and refreshes `public/herbGardenTop10` when the top 10 could change     |

All three throw `HttpsError` (`unauthenticated`, `invalid-argument`, `permission-denied`, `not-found`, `failed-precondition`).

## Approval emails (`submitApproval`)

- `status` is `Approved`, `Denied` or `Archived`. Denied and Archived **require a comment**, checked both in the UI and in the function.
- The approval is written **before** the email is sent, so a Gmail failure never loses a review. `email.status` goes `pending` → `sent` (with `sentAt`, `gmailMessageId`) or `failed` (with `failedAt`). It is `not sent` when no email was requested.
- The email is HTML: the reviewer's comment plus a character sheet built by `createCharacterSheetHtml`, with every value escaped. Subjects: "Approved - …", "Changes Requested - …" (Denied), otherwise "Concord Character Submission".
- It is sent through the Gmail API as the shared mailbox that authorised the OAuth app, with "From: Player Support Team".
- New hero fields that reviewers should see in the email must be added to `createCharacterSheetHtml`.

## Secrets

Firebase Secret Manager, set separately for each project. The frontend never sees them.

```text
GMAIL_CLIENT_ID
GMAIL_CLIENT_SECRET
GMAIL_REFRESH_TOKEN
```

Never commit their values, put them in `.env*`, or give them a `NEXT_PUBLIC_` name.

```sh
# Set or rotate (prompts for each value). Use --project production for prod.
npx -y firebase-tools@latest functions:secrets:set GMAIL_CLIENT_ID --project development
npx -y firebase-tools@latest functions:secrets:set GMAIL_CLIENT_SECRET --project development
npx -y firebase-tools@latest functions:secrets:set GMAIL_REFRESH_TOKEN --project development
```

Redeploy afterwards so the functions pick up the new secret version.

## Build and deploy

Deploys are **manual** and separate from the Cloudflare site deploy. **Don't deploy without explicit approval.**

```sh
npm --prefix functions run build      # type-check and compile. The deploy predeploy hook also runs this
npm run deploy:functions:dev          # deploy to concordcharactercreatordev
npm run deploy:functions:prod         # deploy to concordcharactercreator
```

Deploy to development first, test with dev data and a safe test recipient, then deploy the same source to production. A function change that the site depends on must reach production before or with the matching site release.

## Known gaps

Concurrency bugs in `submitApproval` and `claimThrone` are listed in [known-issues.md](../known-issues.md). There are no automated tests for functions.
