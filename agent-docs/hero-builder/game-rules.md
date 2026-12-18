# Game rules

> **Read when:** a task changes or asks about a character-creation rule.
> **Key files:** `src/utils/form-rules.ts` (rules), `src/context/formContext.tsx` (`validateForm`), `src/utils/validity-helper.ts` (warnings), `src/utils/form-rules.test.ts`

The source of truth is the code. Each rule in `form-rules.ts` carries a `// 📖` comment stating it in plain language, sometimes with a link to the [Concord wiki](https://wiki.concordlarp.com/). **Keep 📖 comments in sync with the code, and add one for every new rule.** The list below summarises them. If the two disagree, the code wins, so fix this file.

Rules change rarely and by hand, usually after a ruleset update. Don't change game policy on your own. Ask the maintainer.

## Experience and skills

- Max XP = **8 + games played**.
- A skill needs its `prereq` and must not clash with its `exclusion` (from `skills.tsx`).
- **Overspend:** a player may go up to **10 XP over** their max. Beyond that a skill can't be selected, and loading prunes the most recently added skills. Any overspend shows a warning asking for an explanation in the final comments. This is intentional, so don't make it a hard error.
- **Ranked skills** (`Name (n)`): rank n needs rank n-1. Cost = base cost + `costExtra` × ranks above base, and buying a rank costs the difference. See [game-data.md](game-data.md).
- **Religious:** `Priest` requires `Faithful` in at least one Sphere. A hero can't take `Faithful` in more than two Spheres.

## Skill-gated options

| Option        | Needs skill  | Capacity                                               | Mandatory pick (counts toward capacity, can't be removed) |
| ------------- | ------------ | ------------------------------------------------------ | --------------------------------------------------------- |
| Spells        | `Magus`      | 2 + 1 per `Additional Spell` rank                      | `Channel Waystone`                                        |
| Crafts        | `Artisan`    | 5 + 2 per `Extra Craft` rank                           | `Artisans Oil`                                            |
| Starting item | `Artisan`    | 1. Must be a **selected Journeyman** craft             |                                                           |
| Potions       | `Apothecary` | 3 + 2 per `Extra Recipe` rank (+1 for Crow Doktor)     | Crow Doktor: `Al-Asah's Antidote`                         |
| Ceremonies    | none         | **Turned off.** Always pruned to none and none offered |                                                           |

- **Potion locks:** a potion with `allowedRealms` and/or `allowedArchetypes` is available if **either** matches.
- **Ceremonies are no longer tracked** by the site. `calculateMaxCeremonies` still exists, but ceremonies are never offered or required. Don't re-enable them without being asked.

## Investments

- **Tier:** fixed at 1 before the first game (`gamesPlayed === 0`). Afterwards 0–10 (`MAX_INVESTMENT_TIER`). **Tier 0 = destroyed:** it clears the investment, variant, diversification, region and territory. Dropping from 1 to 0 needs confirmation in the UI.
- **Naval** needs a coastal territory. **Congregation** needs the `Priest` skill.
- Loading a saved Naval investment in an inland territory clears the investment type but keeps the territory.
- **Variant** (`invOption`): Wilderness and Mine have a list of variants. Must pick one. The UI shows "(Select a variant)" and submission is blocked until one is chosen.
- **Diversification** (`invDiversify`): Business (mine resources) and Farm (wilderness resources) must pick one. The UI shows "(Select a Diversification)" and submission is blocked until one is chosen.
- **Territory** must belong to the selected region.
- **Warning, not a block:** a region not held by your realm runs at half capacity. Naval investments in port territories (`Legend City`, `Bayward South`) are exempt.
- **Warning, not a block:** The Salt Road is no longer controlled by the Concord and requires explicit permission.

## Field resets

| When this changes | These are cleared                                |
| ----------------- | ------------------------------------------------ |
| `realm`           | `archetype`, `culturalTag`, `warband`, `sect`    |
| `investment`      | `invOption`, `invDiversify`                      |
| `invRegion`       | `invTerritory` (even if it would still be valid) |

Every edit adds the field name to `changes`, which reviewers see as highlights. See [saved-format.md](saved-format.md).

## Required to submit (`validateForm`)

- `realm` and `heroName`.
- `culturalTag` if the realm has cultural tags. Currently only Kingdom of Bordevar: Commoner, Common Knight, Noble or Noble Knight.
- Investment, variant (Wilderness and Mine only), diversification (Business and Farm only), region and territory, unless tier is 0.
- `backstory`, `icGoals`, `oocGoals`, and `invDetails` (unless tier is 0).
- **All** spell, craft and potion slots filled.

Not required: archetype, grace, band, sect, starting item, ceremonies. An unfinished hero must stay editable. Being invalid only disables "Save & Submit".

## Other warnings (`validity-helper.ts`)

- `bandWarning`: the chosen `warband` is not in the `public/groupList` bands for the hero's realm.

## Things to keep in mind

- Rules run in the browser to guide the player. They are **not** a security boundary. Don't rely on them to keep invalid data out of Firestore.
- Stricter normalisation silently removes selections from existing saved heroes the next time they load. If a rule gets stricter, warn the maintainer about the effect on existing heroes.
