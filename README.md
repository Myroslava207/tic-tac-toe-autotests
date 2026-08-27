# Tic-Tac-Toe Automation Suite

Playwright + TypeScript end-to-end suite for the Tic-Tac-Toe SDET take-home
SUT (auth by display name, human-vs-computer board, profile stats, game
history, language/theme settings).

> **Status:** all 30 tests pass on Chromium and Firefox against the live SUT.


## Getting started

```bash
npm install
npx playwright install   # downloads browser binaries, first time only
npm test                 # runs the suite; auto-starts the local SUT server
```

Other useful scripts:

```bash
npm run test:smoke    # only the P0 critical path (see docs/TEST_CASES.md)
npm run test:headed   # watch it click through the browser
npm run test:ui       # Playwright's interactive UI mode
npm run report        # open the last HTML report
npm run serve:sut     # serve sut/index.html standalone, http://localhost:4173
```

No manual server setup is required — `playwright.config.ts`'s `webServer`
block serves `sut/index.html` (an untouched copy of the provided SUT) on
port 4173 and waits for it before tests start.

### Running by priority or case ID

Every test carries two tags: its priority (`@P0`–`@P3`) and its case ID from
`docs/TEST_CASES.md` (e.g. `@A1`, `@G4`). Filter with Playwright's `--grep`:

```bash
npx playwright test --grep @P0    # just the 6-case critical smoke suite
npx playwright test --grep @P1    # high-priority regression cases
npx playwright test --grep @G4    # a single case by ID
```

## Layout

```
sut/                  Untouched copy of the provided SUT, served locally for repeatable runs.
docs/
  TEST_PLAN.md         Scope, risk-based rationale for what's "critical", approach.
  TEST_CASES.md        Index: priority scale, critical (P0) path, links into test-cases/.
  test-cases/            One file per feature area — concrete cases, priority-tagged, cross-linked to specs.
src/
  data/types.ts         Shared domain types/enums (Difficulty, GameStatus, CellIndex, ...).
  utils/                Test-data generation (unique names) + the outcome-driven game-play helper.
  components/            Reusable pieces of UI composed by multiple pages (see below).
  pages/                 One class per screen (Auth, Game, Profile, History).
  fixtures/               Custom Playwright fixtures wiring page objects + an authenticated session.
tests/                  One spec file per feature area; specs only call page-object methods.
```

## Architecture

**Page Object Model, composed rather than duplicated.** The nav bar (Play /
Profile / History / Log Out), the language+theme header, and the error-alert
pattern each appear on multiple screens. Each is modeled exactly once under
`src/components/` and *composed into* the pages that show it
(`GamePage.navigationBar`, `ProfilePage.navigationBar`, `HistoryPage.navigationBar`,
`BasePage.header`, `AuthPage.authAlert`/`ProfilePage.profileAlert`) instead of being
redeclared per page.
That's the "no repeated methods" requirement: there is exactly one
`logout()`, one `selectLanguage()`, one way to read an alert's text, no
matter how many pages surface them.

**Where SOLID shows up concretely:**

- **Single Responsibility** — `BoardComponent` only knows about cells,
  `StatusBar` only about the status pill, `NavigationBar` only about nav
  links. A page class (e.g. `GamePage`) owns *composition and screen-level
  behavior* (e.g. "play a move and wait out the opponent"), not locator
  plumbing for pieces that aren't unique to it.
- **Open/Closed** — `BasePage` fixes the contract every screen honors
  (`waitUntilLoaded()`, a shared `header`) without needing edits when a new
  screen is added; new pages extend it.
- **Liskov Substitution** — every page class is a `BasePage` that can be
  waited-on the same way, so shared helpers (e.g. a future
  `expectScreenLoaded(page: BasePage)`) work against any of them
  interchangeably.
- **Interface Segregation** — components expose small, focused surfaces
  (`BoardComponent` doesn't know about navigation; `NavigationBar` doesn't
  know about board state) instead of one page class doing everything.
- **Dependency Inversion** — specs never `new Page()` an object or reach
  for raw `page.locator(...)`. They depend on the fixtures in
  `src/fixtures/test-fixtures.ts`, which construct and hand over the page
  objects; swapping how a page object is built (e.g. adding setup steps)
  never touches a spec file.

**Naming.** Files/classes are named for what a person calls the screen or
widget in conversation (`GamePage`, `BoardComponent`, `NavigationBar`), and
locators are named for what they select, not how (`newGameButton`, not
`btn2`). Test titles read as plain-English statements of behavior so a
failure report is legible without opening the code.

## A deliberate design choice: we don't try to force a win

Some of our tests need a finished game (a win, a loss, or a draw) to check
things like stats and history. We could have scripted an exact sequence of
clicks designed to force the human to win every time — but we don't know
exactly how the computer opponent decides its moves, so a scripted sequence
like that could easily stop working later even though nothing is actually
broken.

Instead, `src/utils/game-play.ts` just plays a normal game — clicking
open cells one at a time — until it ends, whatever the result turns out to
be. The test then checks that the result is *reported correctly*: if
someone won, the highlighted line actually belongs to that winner; if it's
a draw, the board is full with no line highlighted. Other tests (Profile
stats, History rows) then check against that same real result, instead of
assuming a win happened.

This takes a bit more test code to write, but it means the tests won't
randomly break just because the computer's strategy changes — see
`docs/TEST_PLAN.md` §4 for more detail.

