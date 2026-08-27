import { test, expect } from '../src/fixtures/test-fixtures';

/**
 * Each test below carries two tags, e.g. `{ tag: ['@P2', '@S1'] }`:
 *   - `@P0`/`@P1`/`@P2`/`@P3` = priority (Critical/High/Medium/Low)
 *   - `@S1`, `@S2`, ... = case ID, matching docs/test-cases/settings.md
 * They're for filtering runs. For example, run `npx playwright test --grep
 * @P0` for just the critical smoke suite, or `--grep @S1` for one specific
 * case. See docs/TEST_CASES.md for what each priority/case actually means.
 * The tags alone aren't meant to be self-explanatory without it.
 */
test.describe('Settings (language & theme)', () => {
  test('switching language to Persian flips the document to RTL', { tag: ['@P2', '@S1'] }, async ({ authPage }) => {
    await authPage.goto();
    expect(await authPage.header.getDocumentDirection()).toBe('ltr');
    expect(await authPage.header.getDocumentTitle()).toBe('Tic-Tac-Toe');

    await authPage.header.selectLanguage('fa');

    expect(await authPage.header.getDocumentDirection()).toBe('rtl');
    // The browser tab title is translated too, to the Persian name for the
    // game. The visible in-page heading (data-testid="title") is not; that's
    // the SUT's own behavior, not a gap in this test.
    expect(await authPage.header.getDocumentTitle()).toBe('دوز');
  });

  test('switching language back to English restores LTR', { tag: ['@P2', '@S2'] }, async ({ authPage }) => {
    await authPage.goto();

    await authPage.header.selectLanguage('fa');
    await authPage.header.selectLanguage('en');

    expect(await authPage.header.getDocumentDirection()).toBe('ltr');
    expect(await authPage.header.getDocumentTitle()).toBe('Tic-Tac-Toe');
  });

  test('the theme toggle switches between light and dark', { tag: ['@P3', '@S3'] }, async ({ authPage }) => {
    await authPage.goto();
    const initialTheme = await authPage.header.getActiveTheme();

    await authPage.header.toggleTheme();

    expect(await authPage.header.getActiveTheme()).not.toBe(initialTheme);
  });

  test('language and theme choices persist across a page reload', { tag: ['@P2', '@S4'] }, async ({ authPage }) => {
    await authPage.goto();
    await authPage.header.selectLanguage('fa');
    await authPage.header.toggleTheme();
    const themeAfterToggle = await authPage.header.getActiveTheme();

    await authPage.page.reload();

    expect(await authPage.header.getDocumentDirection()).toBe('rtl');
    expect(await authPage.header.getActiveTheme()).toBe(themeAfterToggle);
  });
});
