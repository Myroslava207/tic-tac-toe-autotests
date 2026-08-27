# Test Plan — Tic-Tac-Toe (SDET take-home SUT)

## 1. Scope

The SUT (`sut/index.html`) is a single-page Tic-Tac-Toe app with:

- **Auth** — display-name-only login/register (no password), persisted client-side.
- **Game** — human (X) vs. computer (O) on a 3×3 board, three difficulty levels,
  a hint button, win/draw detection, "New Game".
- **Profile** — rename account, view wins/losses/draws.
- **History** — per-game log (date, difficulty, result), clear history.
- **Settings** — language (English/Persian, incl. RTL layout) and light/dark theme.

Out of scope: performance, accessibility audit, load/security testing, and any
backend (there is none — this is a static, client-only app).

## 2. Environment

Static HTML/CSS/JS served locally (`npm run serve:sut`, or the Playwright
`webServer` block does this automatically for test runs). No external
dependencies, no backend, no seeded data — every test run starts from a clean
browser context.

## 3. Risk areas (why these flows are "critical")

| Area | Why it's critical |
|---|---|
| Auth | Gatekeeper for every other feature; a broken register/login blocks all downstream flows. |
| Board interaction | The core product — placing marks, turn order, win/draw detection. |
| Computer opponent | The only "logic" in the app; must respond, and must not let the human overwrite an occupied cell. |
| Stats & history | Derived state — must stay consistent with actual game outcomes, or the product is lying to the user. |
| Session boundaries | Logout must actually end the session (no stale-state leakage between users on a shared machine). |
| i18n/RTL | Whole-layout mirroring is high-blast-radius — a regression here breaks every screen, not just one string. |

## 4. Test approach

- **Functional/UI automation**: Playwright (TypeScript), Page Object Model,
  one browser context per test (no shared state, no test order dependencies).
- **Cross-browser**: Chromium, Firefox via Playwright projects.
- **Opponent AI**: treated as a black box. Rather than scripting a move
  sequence to force a specific win (brittle — we don't know the AI's exact
  strategy), gameplay tests play to whatever conclusion the board reaches and
  assert that conclusion is *internally consistent* (win → exactly one
  3-in-a-row of the winning mark is highlighted; draw → board full, no line).
  See `src/utils/game-play.ts`.
- **Manual/exploratory** (not automated, listed for completeness): visual
  polish across themes/locales, animation timing (hint pulse, thinking
  blink), responsive layout below 480px, keyboard-only play.

## 5. Scenario groups → coverage

1. **Authentication** — register, duplicate-name rejection, required-field
   validation, login, mode switching, logout. *Automated.*
2. **Gameplay mechanics** — empty initial board, human-then-computer turn
   order, occupied-cell no-op, New Game reset, difficulty options present,
   hint highlights a cell. *Automated.*
3. **Game outcomes** — win/loss/draw reached and correctly reflected on the
   board (highlighting) and, transitively, in stats/history. *Automated
   (outcome-driven, not scripted).*
4. **Navigation** — greeting shows the signed-in name, Play/Profile/History
   links switch screens, logout returns to and stays on the auth screen after
   reload. *Automated.*
5. **Profile** — zeroed stats for a new user, stat increments after a game,
   rename propagates to the nav greeting. *Automated.*
6. **History** — empty state, a finished game produces a row with the right
   result, Clear History empties the table. *Automated.*
7. **Settings** — language switch flips `dir` to `rtl`/`ltr`, theme toggle
   flips `data-theme`, both persist across reload. *Automated.*
8. **Exploratory-only** — visual regression, animations, responsive/mobile
   breakpoints, keyboard navigation, screen-reader labeling depth.

## 6. Assumptions & verification note

This SUT ships as a single obfuscated JS bundle (string-array + base64
encoding). Analysis here was done **statically** (no execution of the app),
per instruction — see `docs/ANALYSIS_NOTES.md` for how the structure below
was recovered and which selectors are certain vs. inferred. **Before relying
on this suite, run it once against the live app and reconcile any selector
mismatches** (see that doc's confidence table) — this is standard practice
whenever automation is authored ahead of a stable, inspectable build.
