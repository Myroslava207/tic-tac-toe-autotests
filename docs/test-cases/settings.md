# Settings

[← Back to index](../TEST_CASES.md)

Cases below are sorted by priority (Critical → Low). IDs (S1, S2, ...) are
stable references — they don't change when a case's priority changes or the
list gets reordered. (No Critical or High cases in this area — language and
theme are self-contained settings, not the core loop.)

## 🟡 Medium

### S1 — Switching to Persian flips the layout to RTL
- **Priority:** 🟡 Medium (P2)
- **Steps:** Select Persian from the language dropdown.
- **Expected result:** `<html dir="rtl">`, and the browser tab title changes from "Tic-Tac-Toe" to "دوز" (the Persian name for the game).
- ✅ Automated — `settings.spec.ts` › *switching language to Persian flips the document to RTL*
- **Note:** Only the browser tab title (`document.title`) is translated here. The visible in-page heading (`data-testid="title"`) stays "Tic-Tac-Toe" in both languages, along with the subtitle and the "Language" label. Everything else in the app does translate correctly, so this is a real bug, not intended behavior. See [BUGS.md, BUG-2](../BUGS.md#bug-2-some-header-text-stays-in-english-when-the-language-is-changed) for details.

### S2 — Switching back to English restores LTR
- **Priority:** 🟡 Medium (P2)
- **Steps:** With Persian active, select English.
- **Expected result:** `<html dir="ltr">`, and the browser tab title reverts to "Tic-Tac-Toe".
- ✅ Automated — `settings.spec.ts` › *switching language back to English restores LTR*

### S4 — Language and theme persist across reload
- **Priority:** 🟡 Medium (P2)
- **Steps:** Set Persian + dark theme, reload the page.
- **Expected result:** Both choices are still applied after reload.
- ✅ Automated — `settings.spec.ts` › *language and theme choices persist across a page reload*

## ⚪ Low

### S3 — Theme toggle switches light/dark
- **Priority:** ⚪ Low (P3)
- **Steps:** Click the theme toggle button.
- **Expected result:** `data-theme` flips between `light` and `dark`.
- ✅ Automated — `settings.spec.ts` › *the theme toggle switches between light and dark*

### S5 — Every screen renders correctly in Persian/RTL
- **Priority:** ⚪ Low (P3)
- **Steps:** With Persian active, visit Auth, Play, Profile, and History.
- **Expected result:** All screens mirror/translate correctly, not just the header shell.
- ⬜ Exploratory — visual concern, best covered by a screenshot/visual-diff pass rather than a DOM assertion.

---

| 🔴 Critical (P0) | 🟠 High (P1) | 🟡 Medium (P2) | ⚪ Low (P3) | Automated | Exploratory-only |
|---|---|---|---|---|---|
| 0 | 0 | 3 | 2 | 4 | 1 |

[← Back to index](../TEST_CASES.md)
