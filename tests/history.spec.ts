import { test, expect } from '../src/fixtures/test-fixtures';
import { playUntilGameOver } from '../src/utils/game-play';

/**
 * Each test below carries two tags, e.g. `{ tag: ['@P3', '@H1'] }`:
 *   - `@P0`/`@P1`/`@P2`/`@P3` = priority (Critical/High/Medium/Low)
 *   - `@H1`, `@H2`, ... = case ID, matching docs/test-cases/history.md
 * They're for filtering runs. For example, run `npx playwright test --grep
 * @P0` for just the critical smoke suite, or `--grep @H1` for one specific
 * case. See docs/TEST_CASES.md for what each priority/case actually means.
 * The tags alone aren't meant to be self-explanatory without it.
 */
test.describe('History', () => {
  // Every test below needs a signed-in user before it starts. Register one
  // fresh, unique user up front, instead of repeating that in every test.
  test.beforeEach(async ({ registeredUser }) => {
    void registeredUser;
  });

  test('a brand-new user sees the empty state', { tag: ['@P3', '@H1'] }, async ({ gamePage, historyPage }) => {
    await gamePage.navigationBar.goToHistory();
    await historyPage.waitUntilLoaded();

    expect(await historyPage.isHistoryEmpty()).toBe(true);
    expect(await historyPage.historyRowCount()).toBe(0);
  });

  test('a finished game appears as a new history row with the matching result and date', { tag: ['@P1', '@H2'] }, async ({
    gamePage,
    historyPage,
  }) => {
    const gameStartedAt = Date.now();
    const outcome = await playUntilGameOver(gamePage);

    await gamePage.navigationBar.goToHistory();
    await historyPage.waitUntilLoaded();

    expect(await historyPage.historyRowCount()).toBe(1);
    const expectedResult = { human: 'win', computer: 'loss', draw: 'draw' } as const;
    expect(await historyPage.resultAt(0)).toBe(expectedResult[outcome]);

    // The date column should be a real, parseable timestamp recorded around
    // when this game was actually played. It should not be blank, not a
    // placeholder, and not left over from some other game.
    const recordedDate = new Date(await historyPage.dateAt(0));
    expect(Number.isNaN(recordedDate.getTime())).toBe(false);
    expect(recordedDate.getTime()).toBeGreaterThanOrEqual(gameStartedAt - 1000);
    expect(recordedDate.getTime()).toBeLessThanOrEqual(Date.now() + 1000);
  });

  test('Clear History empties the table back to the empty state', { tag: ['@P2', '@H3'] }, async ({ gamePage, historyPage }) => {
    await playUntilGameOver(gamePage);

    await gamePage.navigationBar.goToHistory();
    await historyPage.waitUntilLoaded();
    expect(await historyPage.historyRowCount()).toBeGreaterThan(0);

    await historyPage.clearHistory();

    expect(await historyPage.isHistoryEmpty()).toBe(true);
  });
});
