import { test, expect } from '../src/fixtures/test-fixtures';
import { playUntilGameOver } from '../src/utils/game-play';

/**
 * Each test below carries two tags, e.g. `{ tag: ['@P2', '@PR1'] }`:
 *   - `@P0`/`@P1`/`@P2`/`@P3` = priority (Critical/High/Medium/Low)
 *   - `@PR1`, `@PR2`, ... = case ID, matching docs/test-cases/profile.md
 *     (a `PR` prefix, not `P`, so it doesn't collide with the priority tags)
 * They're for filtering runs. For example, run `npx playwright test --grep
 * @P0` for just the critical smoke suite, or `--grep @PR1` for one specific
 * case. See docs/TEST_CASES.md for what each priority/case actually means.
 * The tags alone aren't meant to be self-explanatory without it.
 */
test.describe('Profile', () => {
  // Every test below needs a signed-in user before it starts. Register one
  // fresh, unique user up front, instead of repeating that in every test.
  test.beforeEach(async ({ registeredUser }) => {
    void registeredUser;
  });

  test('a brand-new user starts with zeroed-out stats', { tag: ['@P2', '@PR1'] }, async ({ gamePage, profilePage }) => {
    await gamePage.navigationBar.goToProfile();
    await profilePage.waitUntilLoaded();

    expect(await profilePage.getWins()).toBe(0);
    expect(await profilePage.getLosses()).toBe(0);
    expect(await profilePage.getDraws()).toBe(0);
  });

  test('finishing a game updates the matching stat on the profile', { tag: ['@P1', '@PR2'] }, async ({ gamePage, profilePage }) => {
    const outcome = await playUntilGameOver(gamePage);

    await gamePage.navigationBar.goToProfile();
    await profilePage.waitUntilLoaded();

    const statByOutcome = {
      human: () => profilePage.getWins(),
      computer: () => profilePage.getLosses(),
      draw: () => profilePage.getDraws(),
    };

    expect(await statByOutcome[outcome]()).toBe(1);
  });

  test('renaming the account updates the nav greeting', { tag: ['@P2', '@PR3'] }, async ({ gamePage, profilePage }) => {
    const newName = `renamed-${Date.now()}`;

    await gamePage.navigationBar.goToProfile();
    await profilePage.waitUntilLoaded();
    await profilePage.renameTo(newName);

    await profilePage.navigationBar.goToGame();
    expect(await gamePage.navigationBar.greetingText()).toContain(newName);
  });
});
