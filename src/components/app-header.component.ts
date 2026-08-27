import { Locator, Page } from '@playwright/test';
import { Language, Theme } from '../data/types';

/**
 * The app's top bar (language + theme controls). It lives outside the
 * router-driven #root, so it shows on every screen, including the auth screen.
 */
export class AppHeader {
  readonly appTitle: Locator;
  readonly appSubtitle: Locator;
  readonly languageSelect: Locator;
  readonly themeToggleButton: Locator;

  constructor(private readonly page: Page) {
    this.appTitle = page.getByTestId('title');
    this.appSubtitle = page.getByTestId('subtitle');
    this.languageSelect = page.getByTestId('select-language');
    this.themeToggleButton = page.getByTestId('btn-theme');
  }

  async selectLanguage(language: Language): Promise<void> {
    await this.languageSelect.selectOption(language);
  }

  async toggleTheme(): Promise<void> {
    await this.themeToggleButton.click();
  }

  async getActiveTheme(): Promise<Theme> {
    const theme = await this.page.locator('html').getAttribute('data-theme');
    return (theme ?? 'light') as Theme;
  }

  async getDocumentDirection(): Promise<string | null> {
    return this.page.locator('html').getAttribute('dir');
  }

  /** The browser tab title, which the SUT translates along with the language. */
  async getDocumentTitle(): Promise<string> {
    return this.page.title();
  }
}
