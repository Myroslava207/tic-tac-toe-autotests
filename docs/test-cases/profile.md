# Profile

[← Back to index](../TEST_CASES.md)

> Case IDs use a `PR` prefix (not `P`) so they don't collide with the `P0`–`P3` priority labels.

Cases below are sorted by priority (Critical → Low). IDs (PR1, PR2, ...) are
stable references — they don't change when a case's priority changes or the
list gets reordered. (No Critical cases in this area — see the note on PR2
for why.)

## 🟠 High

### PR2 — Finishing a game updates the matching stat
- **Priority:** 🟠 High (P1)
- **Preconditions:** Signed in.
- **Steps:**
  1. Play a game to completion (win, loss, or draw).
  2. Open the Profile screen.
- **Expected result:** The stat matching the actual outcome reads 1; the other two stay 0.
- ✅ Automated — `profile.spec.ts` › *finishing a game updates the matching stat on the profile*
- *(P1, not P0: stats are a valued but secondary feature — the game itself, not the scoreboard, is the P0 product surface. A wrong stat is bad; it doesn't stop anyone from playing.)*

## 🟡 Medium

### PR1 — New user starts with zeroed-out stats
- **Priority:** 🟡 Medium (P2)
- **Preconditions:** Freshly registered user, no games played.
- **Steps:** Open the Profile screen.
- **Expected result:** Wins = 0, Losses = 0, Draws = 0.
- ✅ Automated — `profile.spec.ts` › *a brand-new user starts with zeroed-out stats*

### PR3 — Renaming the account updates the nav greeting
- **Priority:** 🟡 Medium (P2)
- **Preconditions:** Signed in, on the Profile screen.
- **Steps:**
  1. Change the display name field and save.
  2. Return to the Play screen.
- **Expected result:** Nav greeting reflects the new name everywhere.
- ✅ Automated — `profile.spec.ts` › *renaming the account updates the nav greeting*

## ⚪ Low

### PR4 — Rename to a name already taken by another account
- **Priority:** ⚪ Low (P3)
- **Steps:** Rename to a display name that belongs to a different existing user.
- **Expected result:** Rejected with an error, same as registration's duplicate-name rule (A2) — not independently re-verified for the rename path.
- ⬜ Exploratory — plausible by analogy to A2, but not confirmed.

---

| 🔴 Critical (P0) | 🟠 High (P1) | 🟡 Medium (P2) | ⚪ Low (P3) | Automated | Exploratory-only |
|---|---|---|---|---|---|
| 0 | 1 | 2 | 1 | 3 | 1 |

[← Back to index](../TEST_CASES.md)
