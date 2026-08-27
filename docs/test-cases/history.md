# History

[← Back to index](../TEST_CASES.md)

Cases below are sorted by priority (Critical → Low). IDs (H1, H2, ...) are
stable references — they don't change when a case's priority changes or the
list gets reordered. (No Critical cases in this area — History is
downstream of Gameplay, not the core loop itself.)

## 🟠 High

### H2 — A finished game produces a matching history row, with the right result and date
- **Priority:** 🟠 High (P1)
- **Preconditions:** Signed in.
- **Steps:**
  1. Note the time, then play a game to completion.
  2. Open the History screen.
- **Expected result:** One row appears whose `data-result` (win/loss/draw) matches the game's actual outcome, and whose date column is a valid, parseable timestamp recorded around when the game was actually played (not blank, not a placeholder, not left over from an earlier game).
- ✅ Automated — `history.spec.ts` › *a finished game appears as a new history row with the matching result and date*

## 🟡 Medium

### H3 — Clear History empties the table
- **Priority:** 🟡 Medium (P2)
- **Preconditions:** At least one row of history exists.
- **Steps:**
  1. Click "Clear History".
  2. Accept the confirmation dialog.
- **Expected result:** History returns to the empty state.
- ✅ Automated — `history.spec.ts` › *Clear History empties the table back to the empty state*

## ⚪ Low

### H1 — New user sees the empty-history state
- **Priority:** ⚪ Low (P3)
- **Preconditions:** Freshly registered user, no games played.
- **Steps:** Open the History screen.
- **Expected result:** "No games yet. Play one!" message shown; no table.
- ✅ Automated — `history.spec.ts` › *a brand-new user sees the empty state*

### H4 — History persists across reload / re-login
- **Priority:** ⚪ Low (P3)
- **Steps:** Play a game, reload the page (or log out and back in), check History.
- **Expected result:** The row is still there.
- ⬜ Exploratory — not automated yet.

---

| 🔴 Critical (P0) | 🟠 High (P1) | 🟡 Medium (P2) | ⚪ Low (P3) | Automated | Exploratory-only |
|---|---|---|---|---|---|
| 0 | 1 | 1 | 2 | 3 | 1 |

[← Back to index](../TEST_CASES.md)
