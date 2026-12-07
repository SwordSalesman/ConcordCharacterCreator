# Auth and roles

> **Read when:** touching sign-in, sign-up, password reset, user roles, or any page or action gated by role.
> **Key files:** `src/context/userContext.tsx`, `src/hooks/use-firebase.ts` (auth section), `src/components/common/Modal/LoginModal.tsx`, `src/pages/reset-password.tsx`, `src/pages/approvals/index.tsx`

## Sign-in methods

| Method           | Where                                                     | Notes                                                                                                                                                   |
| ---------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Google           | `signInWithGoogle` (popup)                                | Creates `users/{uid}` on first sign-in **without a `role`**. Errors are logged, not thrown                                                              |
| Email + password | `registerWithEmailAndPassword`, `logInWithEmailAndPassword` | Register writes `users/{uid}` with `role: 1`. If that write fails, the new auth user is deleted                                                       |
| Password reset   | `sendPasswordReset` → email → `/reset-password?mode=resetPassword&oobCode=…` | The site has its own reset page. **Only confirm the `oobCode` when the user submits the form, never on page load**: email security scanners open links and would use up the one-time code |

`LoginModal` (login / register / forgot password) opens from the header, and from "Save & Submit" when signed out.

## UserContext

`useUserContext()` gives `{ user, loading, name, role, isAdmin, error }`.

- `user`, `loading` and `error` come from `useAuthState(auth)`. `name` and `role` are then loaded from `users/{uid}`.
- `isAdmin = role >= 3`.
- **Readiness gap:** `loading` turns false when **auth** finishes, before the role has loaded. For a moment a reviewer looks like `role 0`. Keep this in mind for redirects (see [known-issues.md](known-issues.md)).
- On sign-out, `FormContext` resets the hero form.

## Roles

Stored in `users/{uid}.role` and **assigned by hand in the Firestore console**.

| Value | Role                    | In the code                                                       |
| ----- | ----------------------- | ----------------------------------------------------------------- |
| 0     | Guest (signed out)      | Default                                                           |
| 1     | Player                  | Own data only                                                     |
| 2     | Viewer                  | Nothing in the code checks for it. Any effect would come from the console rules |
| 3     | Editor                  | Passes `isAdmin`, so it is the same as Admin today               |
| 4     | Admin                   | Passes `isAdmin`                                                  |

## Where gating happens

| Gate                                         | Kind                              |
| -------------------------------------------- | --------------------------------- |
| `/approvals`, `/manage-downtime` redirects   | Browser only (UX)                 |
| Header "Approvals" link, home "Team functions" | Browser only (UX)              |
| `/hero`, `/groups` sign-in prompts           | Browser only (UX)                 |
| Direct Firestore reads and writes            | **Console security rules**        |
| `submitApproval`, `getBandMembers`           | **Function checks `users.role` on the server** |

When you add a privileged action, put the check on the server (a Cloud Function or a rule), not only in the UI.
