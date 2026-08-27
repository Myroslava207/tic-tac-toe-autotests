import { test, expect } from '../src/fixtures/test-fixtures';

/**
 * Each test below carries two tags, e.g. `{ tag: ['@P0', '@N1'] }`:
 *   - `@P0`/`@P1`/`@P2`/`@P3` = priority (Critical/High/Medium/Low)
 *   - `@N1`, `@N2`, ... = case ID, matching docs/test-cases/navigation.md
 * They're for filtering runs. For example, run `npx playwright test --grep
 * @P0` for just the critical smoke suite, or `--grep @N1` for one specific
 * case. See docs/TEST_CASES.md for what each priority/case actually means.
 * The tags alone aren't meant to be self-explanatory without it.
 */
test.describe('Navigation', () => {
  // Every test below needs a signed-in user before it starts. Register one
  // fresh, unique user up front, instead of repeating that in every test.
  test.beforeEach(async ({ registeredUser }) => {
    void registeredUser;
  });

  test('the nav greets the signed-in user by name', { tag: ['@P2', '@N1'] }, async ({ gamePage, registeredUser }) => {
    expect(await gamePage.navigationBar.greetingText()).toContain(registeredUser.name);
  });

  test('Profile and History links open their screens, Play returns to the board', { tag: ['@P1', '@N2'] }, async ({
    gamePage,
    profilePage,
    historyPage,
  }) => {
    await gamePage.navigationBar.goToProfile();
    await profilePage.waitUntilLoaded();

    await profilePage.navigationBar.goToHistory();
    await historyPage.waitUntilLoaded();

    await historyPage.navigationBar.goToGame();
    await gamePage.waitUntilLoaded();
  });

  test('Log Out returns to the sign-in screen and ends the session', { tag: ['@P0', '@N3'] }, async ({ authPage, gamePage }) => {
    await gamePage.navigationBar.logout();

    await authPage.waitUntilLoaded();

    // Reloading must not silently restore the previous session.
    await authPage.page.reload();
    await authPage.waitUntilLoaded();
  });
});
