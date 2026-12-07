# Console-managed content

> **Read when:** a task mentions the alert banner, the groups page message, the band list, user roles or security rules, or "why doesn't the code show X".
> **Key files:** `src/hooks/use-firebase.ts`, `src/components/common/Banner/Banner.tsx`, `src/pages/groups/index.tsx`, `src/components/approvals/UploadGroupList.tsx`

Some site behaviour is set by data the maintainer edits by hand in the **Firebase web console**, not by code. An agent can't change these. Tell the maintainer what to edit, and in which project (dev or prod).

| What                       | Where                            | Shape and behaviour                                                                                                                                                                               |
| -------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Alert banner on `/hero`    | `public/alertBannerMessage`      | `{ active, title, body, linkText?, linkUrl?, variant }`. Shown only while `active`. `variant` is `success`, `warning` (default) or `error`. A player's collapsed/expanded choice is kept in localStorage (`waystone-banner-state`) per banner text |
| Groups page message        | `public/groupSubmissionMessage`  | `{ body, buttonText, buttonLink }`. Shown on `/groups` while `features.groupSubmissions` is off, usually a link to a Google Form. `body` is rendered as HTML, with newlines turned into `<br>`     |
| Registered bands and sects | `public/groupList`               | `{ bands: {name, realm}[], sects: {name, realm}[], date }`. Feeds the Band dropdown and the band warning. Written by `saveGroupList`. `UploadGroupList` holds a hard-coded list, and its button is commented out in `Approvals.tsx` |
| User roles                 | `users/{uid}.role`               | 0–4, see [auth-and-roles.md](../auth-and-roles.md). Promoting a reviewer is a console edit                                                                                                      |
| Security rules             | Firestore → Rules                | Not in the repo. See [README.md](README.md#trust-boundary)                                                                                                                                       |
| Function secrets           | Secret Manager                   | See [cloud-functions.md](cloud-functions.md#secrets)                                                                                                                                             |

Code-side switches (feature flags in `settings.ts`, env flags) are in [environments-and-ci.md](../environments-and-ci.md).
