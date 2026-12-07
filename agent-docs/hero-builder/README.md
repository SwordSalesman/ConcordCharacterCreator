# Hero builder

> **Read when:** changing the hero wizard, `FormContext`, or how rules reach the UI.
> **Key files:** `src/context/formContext.tsx`, `src/utils/form-rules.ts`, `src/utils/validity-helper.ts`, `src/components/creator/Creator.tsx`, `src/components/characterCreator/`

Related: [game-rules.md](game-rules.md) (what the rules are), [game-data.md](game-data.md) (the tables), [saved-format.md](saved-format.md) (persistence).

## Who owns what

| Layer                     | File                                      | Owns                                                                                                                                                                                                      |
| ------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rules engine** (pure)   | `src/utils/form-rules.ts`                 | Eligibility, allowances (`Maximum` / `Remaining`), mandatory picks, normalisation and pruning, field side effects, and the `RuleChoice` list for every option. No React. Covered by `form-rules.test.ts`. |
| **State + persistence**   | `src/context/formContext.tsx`             | The `useReducer` over `FormState`, loading the user's hero and approval on auth change, converting to and from the saved format, submission validity (`validateForm`), investment tier UI flags.           |
| **Warnings** (never block) | `src/utils/validity-helper.ts`            | XP overspend, investment outside your realm (half capacity), unregistered band.                                                                                                                           |
| **Pages**                 | `src/components/characterCreator/tabs/*`  | Grouping, sorting, icons, chips, counters, wiki links and confirmation modals. Pages read `choices` and call `toggleItem` / `setField`. **They must not re-implement rules.**                              |

If a page needs to know whether something is allowed, add or extend a `RuleChoice` in `form-rules.ts` and read it from `useFormContext().choices`.

## Reducer actions (`formContext.tsx`)

| Action        | Called by                       | What happens                                                                                                                                                                |
| ------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SET_FIELD`   | `setField(field, value)`        | Calls `applyFieldSideEffects`: records the field in `changes`, applies field resets, then runs full normalisation **only** for rule-affecting fields. Text fields skip it. |
| `TOGGLE_ITEM` | `toggleItem(field, item)`       | Looks up the item's `RuleChoice`. If `canSelect` / `canRemove` is false, the state is unchanged. Otherwise it toggles (lists) or sets/clears (single-choice fields), then applies side effects. |
| `SET_FORM`    | load from Firestore             | `normalizeFormState({...initialState, ...payload})`. Saved heroes are normalised on load.                                                                                   |
| `CLEAR_FORM`  | `resetForm()` ("Reset Form")    | Blank form, but **keeps `date`** so the approval status doesn't change.                                                                                                    |
| `RESET_FORM`  | sign-out                        | Fully blank.                                                                                                                                                                |

Disabled buttons are only feedback. The reducer enforces the same `RuleChoice`, so illegal picks can't enter state through any path.

## Normalisation pipeline (`form-rules.ts`)

`normalizeFormState` = `normalizeSkills` → `normalizeOptions` → `normalizeInvestment`:

1. **Skills:** dedupe, then repeatedly drop skills whose prerequisite is missing or that clash with an exclusion (removing one can invalidate another). Then drop the **most recently added** skills until total cost is within max XP + 10.
2. **Options:** filter spells, crafts and potions to eligible items. Put mandatory picks first (Channel Waystone, Artisans Oil, the Crow Doktor's potion), dedupe, then trim to capacity. Ceremonies are always emptied. Clear the starting item unless it is still a selected Journeyman craft.
3. **Investment:** clamp the tier, clear fields when tier is 0, and drop variants, diversifications, regions and territories that no longer match their parent.

Normalising must be **idempotent** (running it twice gives the same result) and must not mutate its input. Tests check both.

## Context API (`useFormContext()`)

`form`, `setField`, `toggleItem`, `resetForm`, `remaining`, `maximum`, `choices` (a `HeroChoices` of `RuleChoice<T>[]` per option type), `investmentTier`, `investmentStatus`, `validateForm()`, `getFormSummary()`, `approval`, `bands` (from `public/groupList`), `loading`.

`RuleChoice<T>` = `{ value, selected, canSelect, canRemove, selectReason?, removeReason? }`. Pages show the reason as the chip's tooltip.

## Wizard UI

- `src/components/creator/Creator.tsx` is the generic tabbed shell, shared with the group builders. It handles prev/next and reset/submit modals, opens the login modal if signed out, and shows the realm logo watermark (it reads the realm from `FormContext`).
- `src/components/characterCreator/CharacterCreator.tsx` defines the tabs and submits with `saveUserForm(getFormSummary(), ...)`.

| Tab        | Fields                                                                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Intro      | `gamesPlayed` (0 to `(currentYear - 2019) * 2`)                                                                                              |
| Realm      | `realm`. `?civilservice=true` shows **only** the Civil Service realm                                                                         |
| Skills     | `skills`. Selected chips on the left; per-tree accordion on the right, drawn as prerequisite trees                                           |
| Options    | investment (type, tier, variant, diversification, region, territory), `spells`, `crafts`, `startingItem`, `potions`                          |
| Background | `heroName`, `archetype`, `culturalTag`, `grace`, `warband` (select from `bands`), `sect` (free text), `backstory`, `invDetails`, `icGoals`, `oocGoals` |
| Review     | Missing required fields, warnings, `CharacterSheet`, `comments`                                                                              |

`CharacterSheet` (`characterCreator/CharacterSheet.tsx`) renders a `FormState`. It is reused on the approvals page through `characterToFormState`.

## Recipes

- **Change a rule:** edit the calculation or eligibility function in `form-rules.ts`, keep or add its 📖 comment, and add or update a test in `form-rules.test.ts`. Pages normally need no change.
- **Add a new option type:** add the field to `FormState`, add an allowance if it has capacity, an eligibility function, a `*Choices` builder, an entry in `getHeroChoices` and `getChoiceForField`, normalisation in `normalizeOptions`, and the field name to the rule-affecting list in `applyFieldSideEffects`. Then render it from `choices`, and add it to `Character`, the schema doc, `CharacterSheet`, the approvals CSV headers and the email template in `functions/src/index.ts`.
- **Make a field required:** add it to `validateForm` in `formContext.tsx` and to the "Required fields" list in `ReviewPage.tsx`.
