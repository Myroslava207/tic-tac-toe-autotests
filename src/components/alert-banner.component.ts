import { Locator, Page, expect } from '@playwright/test';

/**
 * Wraps the SUT's inline `role="alert"` banners (`.alert--error` / `.alert--ok`)
 * that appear on the auth form and the profile form. Both screens render this
 * same pattern, so it is modeled once and composed wherever it shows up instead
 * of re-implementing "read the error text" on every page object.
 */
export class AlertBanner {
  private readonly bannerMessage: Locator;

  constructor(scope: Page | Locator) {
    this.bannerMessage = scope.getByRole('alert');
  }

  async isVisible(): Promise<boolean> {
    return this.bannerMessage.isVisible();
  }

  async text(): Promise<string> {
    return (await this.bannerMessage.textContent())?.trim() ?? '';
  }

  async expectVisibleContaining(expected: string | RegExp): Promise<void> {
    await expect(this.bannerMessage).toBeVisible();
    await expect(this.bannerMessage).toContainText(expected);
  }

  async expectHidden(): Promise<void> {
    await expect(this.bannerMessage).toBeHidden();
  }
}
