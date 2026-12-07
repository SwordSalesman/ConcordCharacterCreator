# Firebase

> **Read when:** adding or changing any Firestore read/write, auth call or callable function, or reasoning about who can access what.
> **Key files:** `src/hooks/use-firebase.ts`, `functions/src/index.ts`, `firebase.json`, `.firebaserc`

| Doc                                                        | Covers                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------- |
| [firestore-schema.md](firestore-schema.md)                 | Collections and document shapes                         |
| [cloud-functions.md](cloud-functions.md)                   | The three callables, Gmail secrets, building and deploying |
| [console-managed-content.md](console-managed-content.md)   | Data edited by hand in the Firebase console             |

## Projects

| Alias (`.firebaserc`)   | Project ID                   | Used by                                     |
| ----------------------- | ---------------------------- | ------------------------------------------- |
| `development` (default) | `concordcharactercreatordev` | `.env.dev`, the `development` branch preview |
| `production`            | `concordcharactercreator`    | `.env.prod`, https://waystone.concordlarp.com/ |

On the Blaze (pay-as-you-go) plan. Functions are capped at `maxInstances: 2`.

## Client layer

**All** browser Firebase calls live in `src/hooks/use-firebase.ts`: app init from `NEXT_PUBLIC_*` env vars, auth, Firestore reads and writes, and callable wrappers. It is a plain module of async functions, not a React hook. Add new calls there instead of importing the Firebase SDK in components.

| Group        | Functions                                                                                                                                                   |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth         | `signInWithGoogle`, `logInWithEmailAndPassword`, `registerWithEmailAndPassword`, `sendPasswordReset`, `resetPasswordWithCode`, `logout`                     |
| Hero         | `saveUserForm`, `getUserForm`, `getUserFormAndApproval`, `getUserApproval`, `getApproval`, `migrateUser` (admin tooling, keeps the date)                     |
| Users        | `getUserDetails`                                                                                                                                            |
| Reviewers    | `getCharacterList`, `getApprovalList`, `saveApproval` (calls `submitApproval`)                                                                              |
| Groups       | `saveGroup`, `getGroup`, `getGroupList`, `saveGroupList`, `getBandMembers` (callable). `saveGroupApproval` and `getGroupApproval` exist but are unused       |
| Public docs  | `getAlertBannerMessage`, `getGroupSubmissionMessage`, `getThroneLeaderboard`                                                                                |
| Herb garden  | `claimThrone` (callable)                                                                                                                                    |

Firebase JS SDK v9 (modular). `react-firebase-hooks` supplies `useAuthState` in `UserContext`.

## Trust boundary

- The Firestore API is called straight from the browser, so **security rules are the only protection** for direct reads and writes. **The rules live only in the Firebase web console** and are not in this repo. As described, they limit players to their own documents and give reviewers wider read access. Nobody has checked them against the code.
- Any change to who reads or writes what needs a matching console rule change by the maintainer. Say so in your summary. Don't invent replacement rules without seeing the live ones.
- Privileged writes go through Cloud Functions, which check `users/{uid}.role` on the server (`submitApproval`, `getBandMembers`).
- Route guards and `isAdmin` in the browser are only UX. See [auth-and-roles.md](../auth-and-roles.md).
- **There is no enforced schema.** Firestore accepts any shape, and `undefined` values are rejected by default. Keep [firestore-schema.md](firestore-schema.md) updated when stored data changes.

## Error handling

Several read helpers catch errors and return `[]` or `null`, which looks the same as "no data" (see [known-issues.md](../known-issues.md)). New helpers should let the error reach the caller so the UI can tell the difference.
