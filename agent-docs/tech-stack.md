# Tech stack and conventions

> **Read when:** adding a dependency, using a framework feature, or unsure how code here is usually written.
> **Key files:** `package.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.prettierrc`, `components.json`

## Stack

| Area         | Choice                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------ |
| Framework    | Next.js 16, **Pages Router**, React 18, TypeScript 5                                                         |
| Output       | `output: "export"`: a static site in `/out`. **There is no server runtime**                                  |
| Styling      | Tailwind CSS v4 (CSS-first config in `src/styles/globals.css`), `tw-animate-css`. See [ui-and-styling.md](ui-and-styling.md) |
| UI primitives | Radix UI, shadcn-style generated files in `src/components/ui/`, CVA variants                                |
| Backend      | Firebase JS SDK v9 (Auth, Firestore, Functions). See [firebase/](firebase/README.md)                         |
| Icons        | `react-icons` (mostly `gi` game-icons). `lucide-react` only inside `ui/`                                     |
| Other        | `react-hot-toast`, `react-csv` (approvals export), `animejs` and `@dnd-kit/*` (herb garden only)             |
| Tests        | Vitest. See [testing.md](testing.md)                                                                         |
| Node         | 22 (`.nvmrc` 22.13.1, CI uses 22)                                                                            |

## Static export limits

- No API routes, `getServerSideProps`, middleware, ISR or server actions. Anything that needs a server or a secret goes in a **Cloud Function**.
- `images.unoptimized: true`. `next/image` works but doesn't optimise.
- `next start` doesn't serve this setup. Preview `/out` with any static server if needed.
- Query params are read in the browser with `useRouter().query` (for example `?civilservice=true`), so they are empty on first render.

## Code conventions

- **Imports:** `@/*` maps to `src/*`. Use it for new imports. Some older files use relative paths, which is fine to leave.
- **Formatting:** Prettier with **tabs** (width 4), 100 columns, double quotes.
- **Linting:** ESLint 9 flat config: `eslint-config-next` core-web-vitals + typescript. `functions/lib` is ignored.
- **Logic location:** pure logic goes in `src/utils/` (`form-rules.ts`, `data-helper.tsx`, `date-helper.ts`, `approval-helper.ts`, `selection-helper.ts`, `validity-helper.ts`, `odd-jobs.ts` for misc). Firebase calls go in `src/hooks/use-firebase.ts`. Shared state goes in `src/context/`, read through `src/hooks/use-*-context.ts`.
- **Constants:** route paths, status strings, the wiki root and the support email are in `src/utils/constants.ts`.
- **Toasts:** use `toast.promise` around async saves, following `CharacterCreator.tsx`.
- **Comments:** short, explaining *why*. Game rules use `// 📖` (see [game-rules.md](hero-builder/game-rules.md)).
- **Commits:** a short sentence in the imperative. Multi-part commits list items after ` - `. Work happens on `development` or a feature branch (`chore/...`) and is merged by PR.

## Dependency notes

- `optionalDependencies.lightningcss-linux-x64-gnu` is needed for the Cloudflare (Linux) build. Don't remove it.
- `overrides.protobufjs` pins a transitive version (added with the Cloud Functions work). Keep it unless you know why it is there.
- `firebase-tools` is a dev dependency, but deploy scripts call `npx firebase-tools@latest`.
- Unused or stale items are listed in [known-issues.md](known-issues.md#cruft).
