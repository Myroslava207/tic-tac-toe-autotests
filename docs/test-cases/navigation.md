# Navigation

[← Back to index](../TEST_CASES.md)

Cases below are sorted by priority (Critical → Low). IDs (N1, N2, ...) are
stable references — they don't change when a case's priority changes or the
list gets reordered.

## 🔴 Critical

### N3 — Log Out ends the session for good
- **Priority:** 🔴 Critical (P0)
- **Preconditions:** Signed in.
- **Steps:**
  1. Click "Log Out".
  2. Reload the page.
- **Expected result:** Returns to the Auth screen after logout, and stays there after reload (no silent session restore).
- ✅ Automated — `navigation.spec.ts` › *Log Out returns to the sign-in screen and ends the session*

## 🟠 High

### N2 — Play / Profile / History links switch screens
- **Priority:** 🟠 High (P1)
- **Preconditions:** Signed in.
- **Steps:** Click Profile, then History, then Play.
- **Expected result:** Each click shows the corresponding screen; ends back on the board.
- ✅ Automated — `navigation.spec.ts` › *Profile and History links open their screens, Play returns to the board*

## 🟡 Medium

### N1 — Nav greets the signed-in user by name
- **Priority:** 🟡 Medium (P2)
- **Preconditions:** Signed in.
- **Steps:** Look at the nav bar.
- **Expected result:** Greeting text contains the signed-in user's display name.
- ✅ Automated — `navigation.spec.ts` › *the nav greets the signed-in user by name*

---

| 🔴 Critical (P0) | 🟠 High (P1) | 🟡 Medium (P2) | ⚪ Low (P3) | Automated | Exploratory-only |
|---|---|---|---|---|---|
| 1 | 1 | 1 | 0 | 3 | 0 |

[← Back to index](../TEST_CASES.md)
