# Saved hero format

> **Read when:** touching how heroes are saved, loaded, displayed to reviewers or exported. This is the main place data can be lost.
> **Key files:** `src/context/formContext.tsx` (`getFormSummary`, `setFormFromSummaryData`), `src/utils/data-helper.tsx`, `src/utils/character-to-form-state.ts`, `src/components/approvals/types.ts`, `src/hooks/use-firebase.ts` (`saveUserForm`)

Field list: [firestore-schema.md](../firebase/firestore-schema.md) (`characters/{uid}`).

## Two shapes

| Shape                      | Type                                     | Lists                                  |
| -------------------------- | ---------------------------------------- | -------------------------------------- |
| In memory                  | `FormState` (`formContext.tsx`)          | `string[]`                             |
| Firestore / reviewers / CSV | `Character` (`components/approvals/types.ts`) | **comma-separated strings** (`", "`) |

Conversions:

- **Save:** `getFormSummary()` joins lists with `", "`, compresses skills to their top rank, and turns `undefined` into `""`. `saveUserForm` then adds `player`, `email` and a new ISO `date`, and **overwrites** the whole `characters/{uid}` document.
- **Load (player):** `setFormFromSummaryData` splits lists, expands skills, converts legacy diversification, then `SET_FORM` normalises against the current rules.
- **Load (reviewer):** `characterToFormState` converts the same way but **doesn't normalise**, so reviewers see exactly what was saved.

## Skill rank compression

- Saved: only the highest rank of each ranked skill, for example `"Magus, Juggernaut (3)"`.
- Loaded: `getSkillsFromSummary` expands it to `Juggernaut (1), (2), (3)`, starting from the table's base rank.
- Only `skills` is compressed. Other lists are saved as-is (potions can have parentheses in their names).

## Legacy records

- `invDiversify` used to store ranked tiers across several resources (`"Bloodglass (2), Essencite (1)"`). `getDiversificationFromSummary` keeps the first resource without its rank, and the next save writes the single value.
- Old `date` values are `YYYY-MM-DD`. Newer ones are full ISO strings. `prettifyDate` handles both.
- Old territory names were migrated once (see [game-data.md](game-data.md)).

## `changes`

- In memory: the list of field names the player edited this session (added by `applyFieldSideEffects`).
- Saved: comma-separated.
- `submitApproval` sets it to `null` after a review. The approvals `CharacterCard` highlights changed fields only when the hero already has a previous review.

## Dates and status

Submission and approval dates are ISO strings compared **as strings**. "Awaiting Review" means the hero has a submission date and either no approval, or an approval dated before the submission (`src/utils/approval-helper.ts`, `Approvals.tsx`). "Reset Form" keeps `date` so clearing a form doesn't change its status.

## Rules for changes

- Keep the saved format backward compatible. Any change must still load existing records, so add the legacy conversion at the load boundary (`setFormFromSummaryData` and `characterToFormState`) and a test in `data-helper.test.ts` or `character-to-form-state.test.ts`.
- Adding a field means updating `FormState`, `Character`, the schema doc, `CharacterSheet`, the CSV headers in `Approvals.tsx`, and the email sheet in `functions/src/index.ts`.
- Moving lists to real arrays is an open design question, not an approved migration.
