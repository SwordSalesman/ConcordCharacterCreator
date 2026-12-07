# Groups (Bands and Sects)

> **Read when:** working on `/groups`, the Band/Sect builders, band membership or the groups feature flag.
> **Key files:** `src/pages/groups/index.tsx`, `src/context/groupContext.tsx`, `src/components/groupCreator/*`, `src/data/tables/bandArchetypes.ts`, `src/utils/settings.ts`

**Status: built, but switched off.** `getSiteSettings().features.groupSubmissions` is `false`. While it is off, `/groups` shows the `public/groupSubmissionMessage` text and button (usually a Google Form link) instead of the builders. Don't turn it on without the maintainer.

## Flow (when enabled)

1. The player must be signed in **and** have submitted a hero (`form.date`). The group takes its realm from the hero.
2. Pick Band or Sect. The page mounts `<GroupContextProvider type="Band" | "Sect">`, which loads `bands/{uid}` or `sects/{uid}`.
3. The builders reuse the shared `Creator` shell (see [hero-builder](hero-builder/README.md#wizard-ui)).
   - **Band:** Status, Basics (name, band archetype for the realm), Details (archetype-specific fields, visuals, history, oath, goals), Enterprise, Review.
   - **Sect:** Status, Details, Review.
4. Submit with `saveGroup`, which overwrites the owner's doc with a new `date`. The only validity check is a non-empty `name`.

## GroupContext

- `GroupState`: `date`, `type`, `realm`, `name`, `archetypeDetails`, `visuals`, `history`, `oath`, `goals`, `enterprise`.
- `archetypeDetails` is a discriminated union on `archetype`: Knightly Order, Noble House, Clan, Guilder, Haven, Coteria, Borough, each with its own optional fields. **Changing the archetype resets `archetypeDetails` to just `{ archetype }`.**
- `EnterpriseTypes` is the fixed list of enterprise kinds.
- Band archetype metadata (realm, wiki link, prompt label overrides) is in `bandArchetypes.ts`.
- There are no game rules here, unlike the hero builder.

## Membership

- Heroes join a band by choosing it as `warband` on their Background tab. The list comes from `public/groupList` (hand-maintained, see [console-managed-content.md](firebase/console-managed-content.md)), **not** from `bands/*`.
- `getBandMembers` (callable) lists heroes whose `warband` matches a band's name. Its only UI call is commented out in `bandTabs/Intro.tsx`.
- Sect membership is a free-text `sect` field on the hero.

## Missing before go-live

- **No group review UI.** `bandApprovals` / `sectApprovals` exist only as unused helpers (`saveGroupApproval`, `getGroupApproval`).
- **The status tabs show the hero's approval and date** (`useFormContext()` in `bandTabs/Intro.tsx` and `sectTabs/Intro.tsx`), not the group's. `GroupContext` expects an `approval` embedded in the group doc that is never written.
- **`undefined` values** (for example clearing an archetype) are written straight to Firestore, which rejects them by default.
- Approved groups don't automatically reach `public/groupList`.
