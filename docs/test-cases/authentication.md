# Authentication

[← Back to index](../TEST_CASES.md)

Cases below are sorted by priority (Critical → Low). IDs (A1, A2, ...) are
stable references — they don't change when a case's priority changes or the
list gets reordered.

## 🔴 Critical

### A1 — Register with a brand-new display name
- **Priority:** 🔴 Critical (P0)
- **Preconditions:** Signed out, on the Auth screen.
- **Steps:**
  1. Switch to Register mode.
  2. Enter a display name that has never been used before.
  3. Submit.
- **Expected result:** User is signed in and lands on the Play screen.
- ✅ Automated — `auth.spec.ts` › *registering a new display name signs the user in*

### A3 — Log in with an existing display name
- **Priority:** 🔴 Critical (P0)
- **Preconditions:** A user with display name `X` already exists and is currently signed out.
- **Steps:**
  1. Switch to Login mode.
  2. Enter `X`.
  3. Submit.
- **Expected result:** User is signed in and the nav greeting shows `X`.
- ✅ Automated — `auth.spec.ts` › *logging in with a previously registered name signs the user back in*

## 🟠 High

### A2 — Register with a name that's already taken
- **Priority:** 🟠 High (P1)
- **Preconditions:** A user with display name `X` already exists.
- **Steps:**
  1. Switch to Register mode.
  2. Enter `X`.
  3. Submit.
- **Expected result:** An inline error appears ("This name is already taken. Try logging in."); the user stays on the Auth screen, signed out.
- ✅ Automated — `auth.spec.ts` › *registering a name that is already taken shows an error and keeps the user signed out*

### A5 — Log in with a name that was never registered
- **Priority:** 🟠 High (P1)
- **Preconditions:** Signed out, on the Auth screen, Login mode. `X` is a display name that has never been registered.
- **Steps:**
  1. Enter `X`.
  2. Submit.
- **Expected result:** An inline error appears ("No account with this name. Please register."); the user stays on the Auth screen, signed out.
- ✅ Automated — `auth.spec.ts` › *logging in with a name that was never registered shows an error and keeps the user signed out*

## 🟡 Medium

### A4 — Submit the auth form with an empty name
- **Priority:** 🟡 Medium (P2)
- **Preconditions:** Signed out, on the Auth screen, name field empty.
- **Steps:**
  1. Submit without typing a name.
- **Expected result:** Native required-field validation blocks submission; the Auth form stays visible.
- ✅ Automated — `auth.spec.ts` › *submitting the form with an empty name is rejected*

### A6 — Toggle between Login and Register modes
- **Priority:** 🟡 Medium (P2)
- **Preconditions:** On the Auth screen, in either mode.
- **Steps:**
  1. Click the mode-toggle link/button.
- **Expected result:** The form's mode flips (`data-mode` attribute changes) and the title/button text updates accordingly.
- ✅ Automated — `auth.spec.ts` › *switching between login and register modes updates the form*

## ⚪ Low

### A7 — Name with leading/trailing whitespace
- **Priority:** ⚪ Low (P3)
- **Steps:** Register with `"  Sara  "` (spaces around the name).
- **Expected result:** Either trimmed consistently on save/display, or rejected — not yet defined which.
- ⬜ Exploratory — not automated; behavior wasn't confirmed against the live app, so there's nothing certain to assert yet.

### A8 — Name length boundaries
- **Priority:** ⚪ Low (P3)
- **Steps:** Try a 1-character name, a very long name (100+ chars), and a name containing emoji/non-Latin unicode.
- **Expected result:** Min-length validation rejects too-short names (confirmed: `minlength` is enforced). A long name should either be rejected or truncated so it doesn't break the layout. Unicode handling is unconfirmed.
- ⬜ Exploratory — unicode handling not yet observed against the live app. The upper-length bound is confirmed, and it's a real bug: there is no `maxlength` on the input at all, and an accepted long name breaks the page layout. See [BUGS.md, BUG-3](../BUGS.md#bug-3-a-very-long-display-name-breaks-the-whole-page-layout) for details.

---

| 🔴 Critical (P0) | 🟠 High (P1) | 🟡 Medium (P2) | ⚪ Low (P3) | Automated | Exploratory-only |
|---|---|---|---|---|---|
| 2 | 2 | 2 | 2 | 6 | 2 |

[← Back to index](../TEST_CASES.md)
