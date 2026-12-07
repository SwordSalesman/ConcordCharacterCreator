# Herb garden

> **Read when:** working on `/herb-garden` (the "Apothecary" idle-clicker minigame) or its leaderboard.
> **Key files:** `src/pages/herb-garden.tsx`, `src/herb-garden/**`, `functions/src/index.ts` (`claimThrone`)

A secret pet project, linked by the 🌱 in the corner of the home page. It is self-contained: apart from the `claimThrone` leaderboard it doesn't touch the hero, approvals or groups code, and it has its **own** data tables in `src/herb-garden/components/data/`. These are unrelated to `src/data/tables/` even where names overlap (potions, ceremonies). It exists mainly to experiment with game loops and animation, so game feel matters more than perfect balance. Design history: [design-history.md](design-history.md).

## Gameplay loop

Harvest herbs (by clicking, or with farmers) → craft potions in the Laboratory (by clicking, or with apothecaries) → sell them at the Market (by clicking, or with merchants) → spend money on recipes, workers and building upgrades. Later: the Church (priests make crystal mana, ceremonies give timed buffs, praying extends them), market demand and trends, and Senate commissions. **Winning:** buy the `tavern.throne` upgrade ("Claim the Throne of the Concord"). That freezes `throneTimeMs` (Time to Throne), and the win screen offers a leaderboard submission.

## Architecture

| Piece                                   | Role                                                                                                                                                                                                                               |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `context/gameContext.tsx`               | **The whole simulation.** One `useReducer` (`GameState`, `GameAction`), a 100ms `setInterval` sending `TICK_ADVANCE`, fractional accumulators for passive production, a click rate limit (`MIN_CLICK_INTERVAL_MS` = 50), demand and trend maths, buffs, and the `can*` / `get*` selectors the UI calls |
| `context/animationContext.tsx`          | Reads `deltaEvents` (herbGain, potionCraft, potionSell, manaGain, pray) and plays anime.js particles at DOM anchors (`AnimationAnchorId`, for example `herb:GS`), then calls `acknowledgeDeltaEvents`. **The simulation never waits on animation** |
| `context/tutorialContext.tsx`           | Reveals the UI step by step, plus "new" badges (`newComponents`) and the win-screen-seen flag. Stored in localStorage (`apothecary:tutorial-context:v1`)                                                                          |
| `helpers/saveGame.ts`                   | Autosaves the whole state as one JSON blob to localStorage (`apothecary.save.v1`) every 3s. `GAME_SAVE_VERSION` (currently 3) is checked on load. A mismatched or corrupt save is **discarded** (there is no migration code). "Sanitise" functions coerce untrusted JSON; "normalise" functions enforce game consistency |
| `GameMain.tsx`                          | Layout: resources panel, buildings, upgrade menus, settings, win screen                                                                                                                                                            |
| `components/gardens`, `laboratory`, `market`, `church` | One folder per building. Drag-and-drop uses `@dnd-kit`: assigning farmers to herb patches in Gardens, and ordering potion priority in the Laboratory                                                                 |
| `components/WinScreen.tsx`, `Leaderboard.tsx`, `hooks/use-leaderboard.ts` | Calls `claimThrone(throneTimeMs)` and shows the cached top 10 (`public/herbGardenTop10`)                                                                                                   |
| `components/data/changelog.ts`          | The player-facing changelog shown in the settings menu                                                                                                                                                                             |
| `helpers/displayValueHelper.tsx`, `hueHelper.tsx` | Number formatting, colours                                                                                                                                                                                               |

There is no offline progression: the game only advances while the page is open. Saves are per device, with no server copy.

## Data (`components/data/`)

| File            | Defines                                                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `herbs.ts`      | `HERB_IDS` (two-letter ids such as `GS`, `TB`), names, emoji, unlock cost scaling                                                             |
| `potions.ts`    | `POTION_IDS`, a recipe per potion (herb id → count), `sellValue`, `tier`, `tags` (used by market trends), unlock costs                       |
| `workers.ts`    | farmers, apothecaries, merchants, priests: base cost, cost scale, actions per second                                                          |
| `upgrades.ts`   | Every upgrade: `id` (`<building>.<name>`), `buildingId` (gardens, laboratory, market, tavern), `cost`, `prerequisites`, `effects` (merged into `AggregatedUpgradeEffects`) |
| `ceremonies.ts` | Church ceremonies and their buff effects                                                                                                      |
| `gameData.ts`   | Shared emoji and record helpers                                                                                                               |

Ids are `as const` tuples, so TypeScript catches typos everywhere.

## Recipes

- **Add an upgrade:** add an entry to `UPGRADE_DEFINITIONS`. A new kind of effect needs a field in `AggregatedUpgradeEffects` and handling in the reducer or `getBuffEffects`.
- **Add a herb or potion:** add the id to the tuple and a definition. Check that saves still sanitise correctly, since `saveGame.ts` builds records from the id lists.
- **Change the save shape:** bump `GAME_SAVE_VERSION`. Old saves are then wiped unless you add a migration step in `loadGameState`.
- **Player-visible change:** add an entry to `changelog.ts`.
- **Testing:** `NEXT_PUBLIC_HERB_JUMPSTART=true` starts you with 100,000,000 money and skips the tutorial. Settings has a reset. There are no automated tests.

## Leaderboard

`claimThrone` keeps one personal best per user, rejects times under 30s, and returns `{ rank, top10 }`. Details are in [cloud-functions.md](../firebase/cloud-functions.md). Known races are in [known-issues.md](../known-issues.md).
