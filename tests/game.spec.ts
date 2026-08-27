import { test, expect } from '../src/fixtures/test-fixtures';
import { concedingMove, playUntilGameOver, playUntilOutcome, strategicMove } from '../src/utils/game-play';

/**
 * Each test below carries two tags, e.g. `{ tag: ['@P0', '@G1'] }`:
 *   - `@P0`/`@P1`/`@P2`/`@P3` = priority (Critical/High/Medium/Low)
 *   - `@G1`, `@G2`, ... = case ID, matching docs/test-cases/gameplay.md
 * They're for filtering runs. For example, run `npx playwright test --grep
 * @P0` for just the critical smoke suite, or `--grep @G7` for one specific
 * case. See docs/TEST_CASES.md for what each priority/case actually means.
 * The tags alone aren't meant to be self-explanatory without it.
 */
test.describe('Gameplay', () => {
  // Every test below needs a signed-in user on the board before it starts.
  // Register one fresh, unique user up front, instead of repeating that in
  // every test.
  test.beforeEach(async ({ registeredUser }) => {
    void registeredUser;
  });

  test('the board starts empty and ready for the human to move first', { tag: ['@P0', '@G1'] }, async ({ gamePage }) => {
    const marks = await gamePage.board.allMarks();

    expect(marks).toEqual(Array(9).fill('empty'));
    await gamePage.statusBar.expectStatus('your-turn');
    await gamePage.statusBar.expectText('Your turn (X)');
  });

  test('a human move places X and the computer automatically replies with O', { tag: ['@P0', '@G2'] }, async ({ gamePage }) => {
    await gamePage.board.click(4);
    await gamePage.board.expectMarkAt(4, 'x');

    // The status message tells the user the computer is thinking while it
    // works out its reply.
    await expect.poll(() => gamePage.statusBar.isThinking()).toBe(true);
    await gamePage.statusBar.expectText('Computer thinking...');

    // Once it replies, the message hands the turn back to the human.
    await gamePage.statusBar.expectNotThinking();
    const marks = await gamePage.board.allMarks();
    expect(marks.filter((mark) => mark === 'o')).toHaveLength(1);
    await gamePage.statusBar.expectText('Your turn (X)');
  });

  test('an occupied cell is disabled and cannot be overwritten', { tag: ['@P1', '@G3'] }, async ({ gamePage }) => {
    await gamePage.playAndWaitForOpponent(0);

    // The SUT disables a cell's underlying <button> once it's filled, so
    // Playwright correctly refuses to click it (a real user couldn't either).
    // Assert the disabled state and the mark it's protecting instead of
    // attempting a click that would just hang waiting for "enabled".
    expect(await gamePage.board.isDisabled(0)).toBe(true);
    await gamePage.board.expectMarkAt(0, 'x');
  });

  test('a finished game reaches a consistent, correctly highlighted end state', { tag: ['@P0', '@G4'] }, async ({ gamePage }) => {
    const outcome = await playUntilGameOver(gamePage);

    if (outcome === 'draw') {
      const marks = await gamePage.board.allMarks();
      expect(marks).not.toContain('empty');
      expect(await gamePage.board.winningCells()).toHaveLength(0);
    } else {
      const winningCells = await gamePage.board.winningCells();
      expect(winningCells.length).toBeGreaterThanOrEqual(3);
      const expectedMark = outcome === 'human' ? 'x' : 'o';
      for (const index of winningCells) {
        expect(await gamePage.board.markAt(index)).toBe(expectedMark);
      }
    }
  });

  test('New Game resets the board while a game is still in progress', { tag: ['@P1', '@G5'] }, async ({ gamePage }) => {
    await gamePage.playAndWaitForOpponent(0);
    expect(await gamePage.board.allMarks()).not.toEqual(Array(9).fill('empty'));

    await gamePage.startNewGame();

    expect(await gamePage.board.allMarks()).toEqual(Array(9).fill('empty'));
    await gamePage.statusBar.expectStatus('your-turn');
    await gamePage.statusBar.expectText('Your turn (X)');
  });

  test('New Game resets the board after a finished game', { tag: ['@P1', '@G15'] }, async ({ gamePage }) => {
    await playUntilGameOver(gamePage);

    await gamePage.startNewGame();

    expect(await gamePage.board.allMarks()).toEqual(Array(9).fill('empty'));
    expect(await gamePage.board.winningCells()).toHaveLength(0);
    await gamePage.statusBar.expectStatus('your-turn');
    await gamePage.statusBar.expectText('Your turn (X)');

    // A finished game disables every cell. Prove the board is genuinely
    // playable again, not just visually cleared.
    expect(await gamePage.board.isDisabled(0)).toBe(false);
    await gamePage.board.click(0);
    await gamePage.board.expectMarkAt(0, 'x');
  });

  test('the difficulty selector offers, and correctly switches between, all three levels', { tag: ['@P1', '@G6'] }, async ({ gamePage }) => {
    const values = await gamePage.difficultySelect.locator('option').evaluateAll((options) =>
      options.map((option) => (option as HTMLOptionElement).value),
    );
    expect(values.sort()).toEqual(['easy', 'hard', 'medium']);

    // Listing the right options isn't enough on its own. Selecting one has
    // to actually take effect. Switch through all three, in a non-default
    // order, and confirm each selection sticks before moving to the next.
    for (const level of ['hard', 'easy', 'medium'] as const) {
      await gamePage.setDifficulty(level);
      expect(await gamePage.getDifficulty()).toBe(level);
    }
  });

  test('each difficulty level supports a complete, valid game', { tag: ['@P2', '@G14'] }, async ({ gamePage }) => {
    // G6 already proves the selector itself works; this proves each level
    // is actually playable end-to-end, not just selectable.
    for (const level of ['easy', 'medium', 'hard'] as const) {
      await gamePage.setDifficulty(level);
      const outcome = await playUntilGameOver(gamePage);

      const winningCells = await gamePage.board.winningCells();
      if (outcome === 'draw') {
        expect(await gamePage.board.allMarks()).not.toContain('empty');
        expect(winningCells).toHaveLength(0);
      } else {
        expect(winningCells.length).toBeGreaterThanOrEqual(3);
      }

      await gamePage.startNewGame();
    }
  });

  test('the hint button highlights a suggested cell when it is the human turn', { tag: ['@P2', '@G7'] }, async ({ gamePage }) => {
    await gamePage.setDifficulty('easy');
    await expect(gamePage.hintButton).toBeEnabled();

    await gamePage.requestHint();

    const hinted = await gamePage.board.hintedCells();
    expect(hinted.length).toBeGreaterThan(0);
    expect(await gamePage.board.markAt(hinted[0])).toBe('empty');
  });

  test('human wins a game: Profile and History both reflect the win (E2E)', { tag: ['@P1', '@G12'] }, async ({
    gamePage,
    profilePage,
    historyPage,
  }) => {
    // Plays one game, reacting to the board each turn via `strategicMove`
    // (take a win if there is one, else block the computer, else take the
    // center) instead of a scripted sequence. No retry loop: this reliably
    // wins for the human. See docs/test-cases/gameplay.md, case G12, for
    // the numbers behind that.
    await gamePage.setDifficulty('easy');

    const gameStartedAt = Date.now();
    const outcome = await playUntilGameOver(gamePage, strategicMove);
    expect(outcome).toBe('human');

    // 1. The board itself: the winning line belongs to X (the human), and
    // the status message says so.
    const winningCells = await gamePage.board.winningCells();
    expect(winningCells.length).toBeGreaterThanOrEqual(3);
    for (const index of winningCells) {
      expect(await gamePage.board.markAt(index)).toBe('x');
    }
    await gamePage.statusBar.expectText('You win!');

    // 2. Profile: this is a fresh user's only game, so the win count should
    // be exactly one, and the other two stats untouched.
    await gamePage.navigationBar.goToProfile();
    await profilePage.waitUntilLoaded();
    expect(await profilePage.getWins()).toBe(1);
    expect(await profilePage.getLosses()).toBe(0);
    expect(await profilePage.getDraws()).toBe(0);

    // 3. History: exactly one row, with result "win" and a date recorded
    // during this test.
    await profilePage.navigationBar.goToHistory();
    await historyPage.waitUntilLoaded();
    expect(await historyPage.historyRowCount()).toBe(1);
    expect(await historyPage.resultAt(0)).toBe('win');
    const recordedDate = new Date(await historyPage.dateAt(0));
    expect(Number.isNaN(recordedDate.getTime())).toBe(false);
    expect(recordedDate.getTime()).toBeGreaterThanOrEqual(gameStartedAt - 1000);
  });

  test('computer wins a game: Profile and History both reflect the loss (E2E)', { tag: ['@P1', '@G13'] }, async ({
    gamePage,
    profilePage,
    historyPage,
  }) => {
    // Same reactive idea as G12, but plays badly on purpose with
    // `concedingMove` (never take a win, never block) so the computer wins
    // instead. That direction is less reliable, so it keeps a small retry
    // cap of 3 rather than a single game. See docs/test-cases/gameplay.md,
    // case G13, for why one attempt isn't always enough.
    await gamePage.setDifficulty('easy');
    await gamePage.navigationBar.goToProfile();
    await profilePage.waitUntilLoaded();
    const lossesBefore = await profilePage.getLosses();
    await profilePage.navigationBar.goToGame();
    await gamePage.waitUntilLoaded();

    const gameStartedAt = Date.now();
    await playUntilOutcome(gamePage, 'computer', 3, concedingMove);

    // 1. The board itself: the winning line belongs to O (the computer),
    // and the status message says so.
    const winningCells = await gamePage.board.winningCells();
    expect(winningCells.length).toBeGreaterThanOrEqual(3);
    for (const index of winningCells) {
      expect(await gamePage.board.markAt(index)).toBe('o');
    }
    await gamePage.statusBar.expectText('Computer wins.');

    // 2. Profile: loss count went up by exactly one.
    await gamePage.navigationBar.goToProfile();
    await profilePage.waitUntilLoaded();
    expect(await profilePage.getLosses()).toBe(lossesBefore + 1);

    // 3. History: some row recorded during this test has result "loss".
    await profilePage.navigationBar.goToHistory();
    await historyPage.waitUntilLoaded();
    const rowCount = await historyPage.historyRowCount();
    let sawMatchingRow = false;
    for (let i = 0; i < rowCount; i += 1) {
      if ((await historyPage.resultAt(i)) !== 'loss') continue;
      const recordedDate = new Date(await historyPage.dateAt(i));
      if (!Number.isNaN(recordedDate.getTime()) && recordedDate.getTime() >= gameStartedAt - 1000) {
        sawMatchingRow = true;
        break;
      }
    }
    expect(sawMatchingRow).toBe(true);
  });
});
