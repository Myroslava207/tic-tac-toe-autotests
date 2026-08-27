import { test, expect } from '../src/fixtures/test-fixtures';
import { uniqueDisplayName } from '../src/utils/test-id';

/**
 * Each test below carries two tags, e.g. `{ tag: ['@P0', '@A1'] }`:
 *   - `@P0`/`@P1`/`@P2`/`@P3` = priority (Critical/High/Medium/Low)
 *   - `@A1`, `@A2`, ... = case ID, matching docs/test-cases/authentication.md
 * They're for filtering runs. For example, run `npx playwright test --grep
 * @P0` for just the critical smoke suite, or `--grep @A1` for one specific
 * case. See docs/TEST_CASES.md for what each priority/case actually means.
 * The tags alone aren't meant to be self-explanatory without it.
 */
test.describe('Authentication', () => {
  test('registering a new display name signs the user in', { tag: ['@P0', '@A1'] }, async ({ authPage, gamePage }) => {
    await authPage.goto();

    await authPage.register(uniqueDisplayName());

    await gamePage.waitUntilLoaded();
    await expect(gamePage.navigationBar.navBar).toBeVisible();
  });

  test('registering a name that is already taken shows an error and keeps the user signed out', { tag: ['@P1', '@A2'] }, async ({
    authPage,
    gamePage,
  }) => {
    const name = uniqueDisplayName();
    await authPage.goto();
    await authPage.register(name);
    await gamePage.waitUntilLoaded();
    await gamePage.navigationBar.logout();

    await authPage.waitUntilLoaded();
    await authPage.register(name); // same name, still taken

    await authPage.authAlert.expectVisibleContaining(/already taken/i);
    await expect(authPage.authForm).toBeVisible();
  });

  test('logging in with a previously registered name signs the user back in', { tag: ['@P0', '@A3'] }, async ({ authPage, gamePage }) => {
    const name = uniqueDisplayName();
    await authPage.goto();
    await authPage.register(name);
    await gamePage.waitUntilLoaded();
    await gamePage.navigationBar.logout();

    await authPage.waitUntilLoaded();
    await authPage.login(name);

    await gamePage.waitUntilLoaded();
    expect(await gamePage.navigationBar.greetingText()).toContain(name);
  });

  test('logging in with a name that was never registered shows an error and keeps the user signed out', { tag: ['@P1', '@A5'] }, async ({
    authPage,
  }) => {
    await authPage.goto();

    await authPage.login(uniqueDisplayName());

    await authPage.authAlert.expectVisibleContaining(/no account/i);
    await expect(authPage.authForm).toBeVisible();
  });

  test('submitting the form with an empty name is rejected', { tag: ['@P2', '@A4'] }, async ({ authPage }) => {
    await authPage.goto();

    await expect(authPage.displayNameInput).toHaveAttribute('required', '');
    await authPage.submit();

    // Native HTML5 validation blocks submission, so the form just stays put.
    await expect(authPage.authForm).toBeVisible();
  });

  test('switching between login and register modes updates the form', { tag: ['@P2', '@A6'] }, async ({ authPage }) => {
    await authPage.goto();

    const initialMode = await authPage.currentMode();
    await authPage.switchToMode(initialMode === 'login' ? 'register' : 'login');

    expect(await authPage.currentMode()).not.toBe(initialMode);
  });
});
