# Approvals

> **Read when:** changing the reviewer page, approval statuses, approval emails or the CSV export.
> **Key files:** `src/pages/approvals/index.tsx`, `src/components/approvals/*`, `src/utils/approval-helper.ts`, `src/components/common/ApprovalReport/ApprovalReport.tsx`, `functions/src/index.ts` (`submitApproval`)

`/approvals` is for Editors and Admins (`isAdmin`, which is `role >= 3`). The page redirects others home **in the browser only**. The real protection is the Firestore rules (for reading the lists) and `submitApproval`'s role check (for writing).

## Layout

| Component            | Role                                                                                                                                                                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Approvals.tsx`      | Loads **all** `characters` and `approvals` once, joins them by uid, and holds the filter, search, sort, counts and CSV state                                                                            |
| `ListFilter.tsx`     | Status filter (Pending / Approved / Denied / Archived), realm filter, search (hero, player, email), sort by submission or approval date                                                                 |
| `CharacterList.tsx`  | The left-hand list                                                                                                                                                                                   |
| `CharacterCard.tsx`  | The selected hero's details. Highlights fields listed in `changes` when the hero has a previous review                                                                                              |
| `ApprovalPanel.tsx`  | Pick a status, write a comment (template button), toggle "send email", submit through `saveApproval` → `submitApproval`. Shows the previous review and its email status. "Copy email content" puts the previous comment and a rendered `CharacterSheet` on the clipboard as HTML, for emailing by hand |
| `approvalTemplates.ts` | Comment templates per status                                                                                                                                                                       |
| `types.ts`           | `Character`, `ApprovalRecord`, `ApprovalStatus`, `SubmissionStatus`                                                                                                                                  |

## Status logic

- Stored statuses: `Approved`, `Denied` (shown as "Changes Requested"), `Archived`. `Pending` is a filter only and is never stored.
- **Pending / Awaiting Review** = no approval, or the submission `date` is later than the approval `date` (ISO strings compared as strings). The same logic is in `Approvals.tsx` (filter and counts) and `approval-helper.ts` (`getApprovalStatus`, used by `ApprovalReport` on the player side). Keep them in step.
- Archived heroes are hidden from the default "all" view and the CSV, and don't count toward the total.
- Denied and Archived need a comment. Archived never sends an email.
- Reviews always go through the `submitApproval` function. **Never write `approvals/*` from the browser.** Email details are in [cloud-functions.md](firebase/cloud-functions.md).

## Player side

Players see their latest review in `ApprovalReport`, inside `ApprovalModal`. It opens from `ApprovalButton`, which the header shows only on `/hero`. The report shows `SubmissionStatus`: Not Submitted, Awaiting Review, Changes Requested, Approved or Archived.

## CSV export

`react-csv` `CSVLink` with the explicit `csvHeaders` list in `Approvals.tsx`. Newlines and double quotes are stripped from free-text fields. When you add a hero field, add a header for it. The ceremonies column is commented out.

## Groups

There is no group review UI yet. The Heroes/Bands toggle only renders when `features.groupSubmissions` is on, and it does nothing. See [groups.md](groups.md).

Known bugs (stale reviews, CSV snapshot, failed loads looking empty) are in [known-issues.md](known-issues.md).
