# Game data tables

> **Read when:** adding or editing skills, crafts, potions, spells, realms, regions, archetypes, cultural tags, graces or investments.
> **Key files:** `src/data/tables/*`, `src/data/images/realm-logos/`, `src/utils/data-helper.tsx`, `src/utils/migration-helper.ts`

Static, hand-edited TypeScript bundled at build time. It is never fetched from Firestore. Lookup helpers are in `src/utils/data-helper.tsx`.

## ⚠️ Names are stored data

Heroes store selections **by name** as strings (see [saved-format.md](saved-format.md)). If you rename or remove a skill, craft, potion, spell, region or territory, existing heroes that chose it **lose it silently** on their next load, because normalisation drops unknown names. Before renaming, tell the maintainer, who may need a data migration (see below).

## Tables

| File                | Shape                                                                                                          | Used by                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `skills.tsx`        | `{ name, tree, cost, costExtra?, prereq?, exclusion?, icon? }`                                                 | Skills page, rules. `tree` must be one of the Skills page tabs: Combat, Magic, Crafting, Religious, Surgical |
| `crafts.ts`         | `{ rarity: Journeyman \| Expert \| Masterwork, name, type: CraftType }`                                        | Options page, grouped by rarity. New `CraftType` values need an icon in `chipIcon` in `OptionsPage.tsx`      |
| `potions.ts`        | `{ name, type: Potion \| Tonic, allowedRealms?, allowedArchetypes? }`                                          | Options page, rules                                                                                          |
| `spells.ts`         | `{ name, type: Combat \| Support \| Unique }`                                                                  | Options page, rules                                                                                          |
| `ceremonies.ts`     | `{ sphere, name, type?, Magnitude, alignment? }`                                                               | Only the type is imported. Ceremonies are turned off                                                         |
| `realms.ts`         | `Realm` union, `RealmData { name, citizen, subtitle, link, image, desc, archetypeLink? }`, `CivilServiceRealm` | Realm page, watermark, groups. Logos live in `src/data/images/realm-logos/`                                  |
| `regions.ts`        | `{ name, realm, link?, territories: { name, coastal }[] }`                                                     | Investments. Territory `coastal` drives Naval eligibility                                                    |
| `archetypes.ts`     | `{ name, realm }`                                                                                              | Background page                                                                                              |
| `culturalTags.ts`   | `{ name, realm }`                                                                                              | Background page. A realm with tags **requires** one                                                          |
| `graces.ts`         | `{ name, sphere }`                                                                                             | Background page                                                                                              |
| `investments.ts`    | `{ name, options?, diversifyOptions? }`, `MAX_INVESTMENT_TIER`                                                 | Options page, rules. Adding Naval-style or skill-gated investments means a rule in `investmentEligibility`   |
| `bandArchetypes.ts` | Band archetype per realm with wiki link and prompt text                                                        | Groups only                                                                                                  |
| `games.ts`          | `{ name, date }` per event                                                                                     | `getPrevAndNextGame()`, currently unused and out of date                                                     |
| `bands.json`        | `{ realm, name }[]`                                                                                            | Not imported. The live list is `public/groupList` in Firestore                                               |
| `old/*.json`        | Old region data and the old→new territory map                                                                  | `migration-helper.ts`                                                                                        |

Realm-specific behaviour hard-coded by name elsewhere: `Crow Doktor` (rules), `Greenweald Baronies` wiki link (`odd-jobs.ts`), port territories (`validity-helper.ts`).

## Ranked skills

- Ranked names end in ` (n)`, for example `Juggernaut (1)` or `Divine Invoker (Lumos) (1)`. `parseRankedName` only treats a **trailing number** in parentheses as a rank. `Faithful (Lumos)` is an ordinary name.
- The table holds **only the lowest rank**. Higher ranks are derived by `getSkillData` / `getNextSkill`: cost = `cost + costExtra × (rank - base)`, prerequisite = the previous rank, and the exclusion and icon are inherited.
- `costExtra: 0` means every rank costs the same. No `costExtra` means the skill has no further ranks.
- Capacity rules count skills with `startsWith` (`"Artisan"`, `"Apothecary"`, `"Extra Craft"`, `"Extra Recipe"`, `"Additional Spell"`...). A new skill whose name starts with one of these would silently add slots.

## Recipes

- **Add a skill:** append to `skills.tsx` with the correct `tree`. For special rules (like Priest or Faithful), add the rule in `form-rules.ts`, not in the table.
- **Add a realm:** add it to the `Realm` union and `realms`, add a logo, and add archetypes, regions and optional cultural tags. Check the realm-name special cases above.
- **Add a region or territory:** edit `regions.ts`. Renaming a territory needs a migration.

## Data migrations

There is one historical example: the territory rename.

- `src/utils/migration-helper.ts`: `handleMigrateInvestments(characters)` maps `invTerritory` through `old/regionMigration.json` and rewrites each character with `migrateUser`, which **doesn't change the submission date**.
- `src/data/logs/territory-migration.txt` is the log of that run.

Migrations write to live data. Never run one without explicit approval, and test against the dev project first.
