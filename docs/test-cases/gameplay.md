# Gameplay

[← Back to index](../TEST_CASES.md)

Cases below are sorted by priority (Critical → Low). IDs (G1, G2, ...) are
stable references — they don't change when a case's priority changes or the
list gets reordered.

## 🔴 Critical

### G1 — Board starts empty, human moves first
- **Priority:** 🔴 Critical (P0)
- **Preconditions:** Freshly signed-in user, on the Play screen.
- **Steps:** Load the Play screen; do nothing else.
- **Expected result:** All 9 cells are empty; status shows `your-turn`, with the message "Your turn (X)".
- ✅ Automated — `game.spec.ts` › *the board starts empty and ready for the human to move first*

### G2 — Human move triggers an automatic computer reply
- **Priority:** 🔴 Critical (P0)
- **Preconditions:** Signed in, empty board.
- **Steps:** Click any empty cell.
- **Expected result:** The clicked cell shows `X`. The status message switches to "Computer thinking..." while it calculates its reply, then exactly one cell shows `O` and the message returns to "Your turn (X)".
- ✅ Automated — `game.spec.ts` › *a human move places X and the computer automatically replies with O*

### G4 — A finished game reaches a consistent end state
- **Priority:** 🔴 Critical (P0)
- **Preconditions:** Signed in, empty board.
- **Steps:** Play cells one at a time until the game ends (win, loss, or draw — whichever the opponent produces).
- **Expected result:** If someone won, exactly one 3-in-a-row of that winner's mark is highlighted (`is-win`); if it's a draw, the board is full with no line highlighted.
- ✅ Automated — `game.spec.ts` › *a finished game reaches a consistent, correctly highlighted end state*
- **Note:** This test doesn't try to force a win, loss, or draw. It just plays a normal game and checks that whatever result happens is shown correctly. That's on purpose — we can't control how the computer opponent plays, so forcing one specific outcome would make the test unreliable. See `README.md` → "A deliberate design choice" for more detail. The exact status *message* text is confirmed and asserted for "your turn" ("Your turn (X)"), "computer thinking" ("Computer thinking..."), a human win ("You win!"), and a computer win ("Computer wins.") — see G1, G2, G12, and G13. The draw message text was attempted but not reached in sampling (draws proved hard to provoke against this opponent), so it's not asserted anywhere yet.

## 🟠 High

### G3 — An occupied cell can't be overwritten
- **Priority:** 🟠 High (P1)
- **Preconditions:** At least one cell already has a mark.
- **Steps:** Try to click a filled cell.
- **Expected result:** The cell is disabled (not clickable) and its existing mark is unchanged.
- ✅ Automated — `game.spec.ts` › *an occupied cell is disabled and cannot be overwritten*

### G5 — New Game resets the board while a game is still in progress
- **Priority:** 🟠 High (P1)
- **Preconditions:** A game in progress (at least one move made, not yet finished).
- **Steps:** Play one move, then click "New Game".
- **Expected result:** All 9 cells clear and status returns to `your-turn`, with the message "Your turn (X)".
- ✅ Automated — `game.spec.ts` › *New Game resets the board while a game is still in progress*

### G12 — 🎯 Human wins a game: Profile and History both reflect the win (E2E)
- **Priority:** 🟠 High (P1)
- **Preconditions:** Signed in, easy difficulty.
- **Steps:**
  1. Note the current time.
  2. Play a single game, reacting to the board turn by turn (take a winning move if there is one, otherwise block the computer's winning move, otherwise take the center) instead of a pre-scripted sequence. No retry loop. See the note below for why one game is enough here.
  3. Go to Profile.
  4. Go to History.
- **Expected result:** The board shows a valid winning line of `X`s, and the status message says "You win!". Since this is a fresh user's only game, Profile's win count is exactly 1 (losses and draws both 0), and History has exactly one row, with result `win` and a date recorded during this test.
- ✅ Automated — `game.spec.ts` › *human wins a game: Profile and History both reflect the win (E2E)*
- **Note:** This plays a single game with no retry, using `strategicMove` from `src/utils/game-play.ts`. Measured against the live app with proper move-by-move synchronization (an earlier, less careful sample using a fixed delay instead gave misleading numbers): `strategicMove` on 'easy' difficulty won 15 out of 15 games sampled, compared to about 80% for naive first-open-cell play. That's reliable enough that a retry loop would just be unnecessary complexity. It's still not an absolute guarantee: the exact same human moves produced different outcomes across repeated games in earlier measurements, which means the computer's replies aren't fully predictable (same reasoning as G4, why the opponent is treated as a black box). If this test ever does fail on the `expect(outcome).toBe('human')` line, that's a genuine signal worth investigating, not an assertion that was too strict.

### G13 — 🎯 Computer wins a game: Profile and History both reflect the loss (E2E)
- **Priority:** 🟠 High (P1)
- **Preconditions:** Signed in, easy difficulty.
- **Steps:**
  1. Note the loss count on Profile and the current time.
  2. Play games, reacting to the board turn by turn (never take a winning move, never block the computer's winning move) and resetting between attempts, until the computer wins one. Up to 3 attempts.
  3. Go to Profile.
  4. Go to History.
- **Expected result:** The board shows a valid winning line of `O`s, and the status message says "Computer wins."; Profile's loss count is exactly one higher than before step 2; History has a row with result `loss` and a date recorded during this test.
- ✅ Automated — `game.spec.ts` › *computer wins a game: Profile and History both reflect the loss (E2E)*
- **Note:** Same reactive approach as G12, using `concedingMove` from `src/utils/game-play.ts` instead of `strategicMove`, but this direction is harder and keeps a small retry cap of 3 rather than dropping the loop entirely. Why: there's a genuine tic-tac-toe endgame situation `concedingMove` cannot avoid. Sometimes exactly two empty cells are left, one completes the human's own line and the other blocks the computer's, and whoever's turn it is has to take one of the two; there is no third option. That's a structural property of the position itself, not a flaw in the move-picking logic. Measured against the live app: `concedingMove` on 'easy' difficulty let the computer win 11 out of 15 games sampled (about 73%), compared to only about 20% for naive first-open-cell play. On 'hard' difficulty the computer won 0 out of 15 games in the same measurement, counterintuitively worse than 'easy' rather than better, worth investigating separately if someone wants to dig into the AI's actual strategy per difficulty. With a roughly 73% chance per game, 3 attempts reach a computer win about 98% of the time, a safety margin for that unavoidable coin-flip without masking a real failure if the app's behavior changes.

### G15 — New Game resets the board after a finished game
- **Priority:** 🟠 High (P1)
- **Preconditions:** A finished game (win/loss/draw).
- **Steps:** Play a full game to completion, then click "New Game".
- **Expected result:** All 9 cells clear, status returns to `your-turn` with the message "Your turn (X)", no leftover win-highlighting, and the board is genuinely clickable again — not just visually cleared (a finished game disables every cell; this proves the reset actually re-enables them).
- ✅ Automated — `game.spec.ts` › *New Game resets the board after a finished game*
- **Note:** Split out from what used to be a combined G5, since it's the more realistic "play again" scenario and the one most likely to reveal a reset that only clears marks but forgets to lift the game-over `disabled` state.

### G6 — Difficulty selector offers, and correctly switches between, all three levels
- **Priority:** 🟠 High (P1)
- **Preconditions:** On the Play screen.
- **Steps:**
  1. Open the difficulty dropdown; confirm the option list.
  2. Select Hard, then Easy, then Medium (deliberately not in listed order), checking after each selection that it actually applied.
- **Expected result:** Options are exactly `easy`, `medium`, `hard`; switching to any one of them updates the selector's value to match — the selection isn't ignored or stuck on a previous level.
- ✅ Automated — `game.spec.ts` › *the difficulty selector offers, and correctly switches between, all three levels*
- **Note:** Raised from Medium to High — adjustable difficulty is a core, advertised feature of this game, not a cosmetic setting. It's not enough for the right options to just be *listed*; switching between them has to actually work, or a player choosing "Hard" could silently still be playing Easy. That's direct user-facing friction on a primary control, same category as G3/G5. This case only covers switching with no game in progress. Switching mid-game prompts a native confirmation dialog ("Change difficulty and start a new game?") and, if accepted, applies the new difficulty and resets the board — confirmed working correctly, not covered by an automated test yet.

## 🟡 Medium

### G7 — Hint highlights a suggested cell
- **Priority:** 🟡 Medium (P2)
- **Preconditions:** Signed in, easy difficulty, it's the human's turn.
- **Steps:** Click "Hint".
- **Expected result:** At least one empty cell becomes highlighted (`is-hint`).
- ✅ Automated — `game.spec.ts` › *the hint button highlights a suggested cell when it is the human turn*
- **Note:** Scoped to the first hint on an empty board on purpose. Later in a game, hint sometimes highlights a cell that is already filled. See [BUGS.md, BUG-1](../BUGS.md#bug-1-hint-sometimes-points-at-a-cell-that-is-already-filled) for details.

### G14 — Each difficulty level supports a complete, valid game
- **Priority:** 🟡 Medium (P2)
- **Preconditions:** On the Play screen.
- **Steps:** For each of Easy, Medium, and Hard: select the level, play a full game to completion, then New Game before moving to the next level.
- **Expected result:** Every level reaches a valid, consistent end state (a real win line, or a full board with no line for a draw) — proving each level is genuinely playable end-to-end, not just selectable.
- ✅ Automated — `game.spec.ts` › *each difficulty level supports a complete, valid game*
- **Note:** Complements G6 (which only checks that *selecting* a level works) by actually playing a game at each one.

## ⚪ Low

### G8 — Hint availability on Hard difficulty
- **Priority:** ⚪ Low (P3)
- **Steps:** Switch to Hard difficulty during the human's turn; check whether "Hint" is enabled.
- **Expected result:** Unconfirmed — the bundle has a disabled-state condition suggesting hints may be gated by difficulty, but this wasn't verified against the live app.
- ⬜ Exploratory — verify manually first, then promote to automated if confirmed.

### G9 — Higher difficulty plays measurably better
- **Priority:** ⚪ Low (P3)
- **Steps:** Play many games at each difficulty; compare win rates.
- **Expected result:** Win rate for the human should drop as difficulty increases.
- ⬜ Exploratory — statistical by nature, not suited to a single deterministic assertion.

### G10 — Keyboard-only play
- **Priority:** ⚪ Low (P3)
- **Steps:** Tab through the board and use Enter/Space to place a mark, without a mouse.
- **Expected result:** Full game is playable via keyboard alone.
- ⬜ Exploratory — accessibility pass, not covered by the current suite.

---

| 🔴 Critical (P0) | 🟠 High (P1) | 🟡 Medium (P2) | ⚪ Low (P3) | Automated | Exploratory-only |
|---|---|---|---|---|---|
| 3 | 6 | 2 | 3 | 11 | 3 |

[← Back to index](../TEST_CASES.md)
