import { test as base } from '@playwright/test';
import { AuthPage } from '../pages/auth.page';
import { GamePage } from '../pages/game.page';
import { ProfilePage } from '../pages/profile.page';
import { HistoryPage } from '../pages/history.page';
import { uniqueDisplayName } from '../utils/test-id';

export interface RegisteredUser {
  name: string;
}

interface Fixtures {
  authPage: AuthPage;
  gamePage: GamePage;
  profilePage: ProfilePage;
  historyPage: HistoryPage;
  /**
   * Registers a fresh, never-before-seen display name and leaves the browser
   * signed in on the game screen. Specs that need a logged-in session pull
   * this in via `test.beforeEach(({ registeredUser }) => {})`, instead of
   * every individual test asking for it. See game.spec.ts, profile.spec.ts,
   * history.spec.ts, and navigation.spec.ts. Specs that don't need a session
   * (auth.spec.ts, settings.spec.ts) simply never reference it.
   */
  registeredUser: RegisteredUser;
}

/**
 * Extends Playwright's base test with our page objects (Dependency Inversion:
 * specs depend on these abstractions, never on raw locators).
 */
export const test = base.extend<Fixtures>({
  authPage: async ({ page }, use) => {
    await use(new AuthPage(page));
  },

  gamePage: async ({ page }, use) => {
    await use(new GamePage(page));
  },

  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },

  historyPage: async ({ page }, use) => {
    await use(new HistoryPage(page));
  },

  registeredUser: async ({ page, authPage }, use) => {
    const name = uniqueDisplayName();
    await authPage.goto();
    await authPage.register(name);
    await new GamePage(page).waitUntilLoaded(); // holds the fixture's contract: signed in AND on the game screen
    await use({ name });
  },
});

export { expect } from '@playwright/test';
