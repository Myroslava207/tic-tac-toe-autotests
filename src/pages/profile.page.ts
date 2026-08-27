import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { NavigationBar } from '../components/navigation-bar.component';
import { AlertBanner } from '../components/alert-banner.component';

/** The Profile screen: editable display name plus read-only win/loss/draw stats. */
export class ProfilePage extends BasePage {
  readonly navigationBar: NavigationBar;
  readonly profileForm: Locator;
  readonly displayNameInput: Locator;
  readonly saveProfileButton: Locator;
  readonly profileAlert: AlertBanner;
  readonly winsStat: Locator;
  readonly lossesStat: Locator;
  readonly drawsStat: Locator;

  constructor(page: Page) {
    super(page);
    this.navigationBar = new NavigationBar(page);
    this.profileForm = page.getByTestId('profile-form');
    this.displayNameInput = page.getByTestId('input-profile-name');
    this.saveProfileButton = page.getByTestId('btn-save-profile');
    this.profileAlert = new AlertBanner(this.profileForm);
    this.winsStat = page.getByTestId('profile-wins');
    this.lossesStat = page.getByTestId('profile-losses');
    this.drawsStat = page.getByTestId('profile-draws');
  }

  async waitUntilLoaded(): Promise<void> {
    await expect(this.profileForm).toBeVisible();
  }

  async renameTo(newName: string): Promise<void> {
    await this.displayNameInput.fill(newName);
    await this.saveProfileButton.click();
  }

  private async statValue(statLocator: Locator): Promise<number> {
    const text = (await statLocator.textContent()) ?? '0';
    return Number.parseInt(text.trim(), 10);
  }

  async getWins(): Promise<number> {
    return this.statValue(this.winsStat);
  }

  async getLosses(): Promise<number> {
    return this.statValue(this.lossesStat);
  }

  async getDraws(): Promise<number> {
    return this.statValue(this.drawsStat);
  }
}
