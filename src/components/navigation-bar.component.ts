import { Locator, Page } from '@playwright/test';

/**
 * The signed-in nav (`data-testid="nav"`): greeting/avatar + Play/Profile/History
 * links + Log Out. Shared by GamePage, ProfilePage and HistoryPage so the
 * cross-screen navigation actions live in exactly one place.
 */
export class NavigationBar {
  readonly navBar: Locator;
  readonly userGreeting: Locator;
  readonly playNavButton: Locator;
  readonly profileNavButton: Locator;
  readonly historyNavButton: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.navBar = page.getByTestId('nav');
    this.userGreeting = this.navBar.getByTestId('hello-user');
    this.playNavButton = this.navBar.getByTestId('nav-play');
    this.profileNavButton = this.navBar.getByTestId('nav-profile');
    this.historyNavButton = this.navBar.getByTestId('nav-history');
    this.logoutButton = this.navBar.getByTestId('btn-logout');
  }

  async goToGame(): Promise<void> {
    await this.playNavButton.click();
  }

  async goToProfile(): Promise<void> {
    await this.profileNavButton.click();
  }

  async goToHistory(): Promise<void> {
    await this.historyNavButton.click();
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }

  async greetingText(): Promise<string> {
    return (await this.userGreeting.textContent())?.trim() ?? '';
  }
}
