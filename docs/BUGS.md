# Known Bugs

[← Back to index](TEST_CASES.md)

Real problems found while testing the live app. Each one below was actually
reproduced, not just guessed from reading the code. Each entry says how
often it happened and whether a test covers it.

## BUG-1: Hint sometimes points at a cell that is already filled

- **Severity:** Medium. It doesn't break the game (you can't click a filled
  cell anyway), but the advice it gives is wrong when it happens.
- **Preconditions:** Signed in, easy difficulty, in the middle of a game.
- **Steps to reproduce:** Play a game. Click "Hint" on your turn, right
  after the board changes (right after your move, or right after the
  computer's move). Repeat across a few games. It does not happen every
  time.
- **Expected result:** The hint always points at an empty, playable cell.
- **Actual result:** Sometimes the hint highlights a cell that already has
  an X or O in it. It looks like the hint is calculated from an older
  version of the board, not the current one. Waiting longer does not fix
  it. The wrong hint just stays there until you click Hint again.
- **Evidence:** Happened 3 times out of 20 hint checks across 6 games,
  about 1 in 7. Each time, the exact board state and the wrong cell number
  were logged.
- **Test coverage:** Not covered. Test case G7 in `gameplay.md` only checks
  the very first hint on an empty board, which never hits this problem. A
  test for the mid-game case would fail about 1 in 7 runs, so it was left
  out on purpose until the underlying issue is fixed.

## BUG-2: Some header text stays in English when the language is changed

- **Severity:** Low. Nothing breaks, it just looks inconsistent.
- **Preconditions:** Any screen.
- **Steps to reproduce:** Change the language dropdown from English to
  Persian.
- **Expected result:** All text on screen should switch to Persian, since
  the app already does this correctly almost everywhere.
- **Actual result:** Three pieces of text never change, no matter the
  language: the app title ("Tic-Tac-Toe"), the subtitle ("A small game for
  test automation"), and the word "Language" next to the dropdown itself.
  Everything else does switch correctly: the nav links, the Hint/New
  Game/Log Out buttons, the turn and win/loss messages, the Profile and
  History page text, even the greeting ("Hello," becomes "سلام،"). One more
  small mismatch: the browser tab's title does translate (it becomes
  "دوز"), even though the same title text on the page itself does not. So
  the two copies of the same title disagree with each other.
- **Evidence:** Compared every visible piece of text on the Play, Profile,
  and History screens in both languages. Only the three items above failed
  to change.
- **Test coverage:** Partly covered. Test cases S1 and S2 in `settings.md`
  check that the browser tab title changes correctly. Neither test checks
  the on-page title, subtitle, or "Language" label, since those are
  currently expected (wrongly) to stay in English until this bug is fixed.

## BUG-3: A very long display name breaks the whole page layout

- **Severity:** Medium. The app still works underneath, but the page
  becomes hard to use: content spreads out sideways and needs horizontal
  scrolling to see everything, including the game board itself.
- **Preconditions:** None. Any screen, right after signing in.
- **Steps to reproduce:** Register or rename to a very long display name
  (a couple hundred characters is enough). Look at any screen you're signed
  into.
- **Expected result:** A long name should be cut short with "..." (or
  wrapped onto another line), keeping the rest of the page laid out
  normally.
- **Actual result:** The greeting text ("Hello, ...") stretches out as one
  long line and pushes everything next to and below it sideways. The whole
  page becomes wider than the screen, so the reader has to scroll right to
  see content that would otherwise be directly below, like the game board
  or the New Game / Hint / Reset buttons. Two panels of the page end up
  visibly split apart with a gap between them. Confirmed with a screenshot
  from the live app, and the input that accepts the display name has no
  length limit at all, so there's nothing stopping a name this long from
  being entered in the first place.
- **Cause found in the page's styling:** the greeting text already has the
  CSS meant to cut it short (`white-space: nowrap`, `overflow: hidden`,
  `text-overflow: ellipsis`), but it's missing a `max-width`, so that
  cutoff code never actually triggers. It just keeps growing sideways
  instead.
- **Evidence:** Reproduced with a 221-character name. The greeting element
  measured 1523px wide in a 1323px-wide window, and the page needed to
  scroll to 1952px wide to show everything.
- **Test coverage:** Not covered by an automated test yet.

---

[← Back to index](TEST_CASES.md)
