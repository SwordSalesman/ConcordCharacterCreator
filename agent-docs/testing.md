# Testing

> **Read when:** deciding what to run after a change, or adding tests.
> **Key files:** `vitest.config.mts`, `src/utils/*.test.ts`

## Setup

Vitest, Node environment, no browser and no Firebase. It picks up `src/**/*.test.ts`, and the `@` alias works. Tests sit next to the helper they cover.

```bash
npm test                                   # one run of everything
npm test -- src/utils/form-rules.test.ts   # one file
npx vitest                                 # watch mode
```

| File                              | Covers                                                                                                                                  |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `form-rules.test.ts`              | Allowances, skill prerequisites, exclusions, Faithful limits, tier progression, pruning, overspend floor, mandatory picks, investment normalisation, field side effects, idempotence |
| `data-helper.test.ts`             | Ranked-name parsing, skill compression and expansion, legacy diversification, skill cost lookup                                         |
| `character-to-form-state.test.ts` | Converting a saved `Character` to `FormState` for reviewers                                                                             |

**Not covered:** React components and pages, Firebase reads and writes, Cloud Functions, the herb garden.

## What to run

Don't run everything for every change.

| Change                                                 | Run                                                                 |
| ------------------------------------------------------ | ------------------------------------------------------------------- |
| `form-rules.ts`, `data-helper.tsx`, saved-format code  | `npm test` (add or adjust a test for the behaviour)                 |
| Components, pages, types                               | `npm run build` (type-checks); `npm run lint` if you touched hooks or imports |
| `functions/src`                                        | `npm --prefix functions run build`                                  |
| Docs only                                              | Nothing                                                             |
| Unsure whether it's significant                        | Ask the maintainer                                                  |

`npm run build` needs a `.env` (`npm run env:dev`).

## Writing tests

- Build states with a small `form({...})` helper over `FormState` defaults, like the existing files.
- Test behaviour through the exported functions (`normalizeFormState`, `applyFieldSideEffects`, `getHeroChoices`, `calculateAllowances`), not internals.
- For saved-format changes, include a **legacy** input case, not just freshly created data.
