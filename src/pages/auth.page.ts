import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { AlertBanner } from '../components/alert-banner.component';

type AuthMode = 'login' | 'register';

/**
 * The signed-out screen. The SUT authenticates by display name only (no
 * password) and toggles a single form between "login" and "register" modes.
 */
export class AuthPage extends BasePage {
  readonly authForm: Locator;
  readonly authTitle: Locator;
  readonly displayNameInput: Locator;
  readonly authSubmitButton: Locator;
  readonly authModeToggleButton: Locator;
  readonly authAlert: AlertBanner;

  constructor(page: Page) {
    super(page);
    this.authForm = page.getByTestId('auth-form');
    this.authTitle = page.getByTestId('auth-title');
    this.displayNameInput = this.authForm.locator('input[name="name"]');
    this.authSubmitButton = this.authForm.locator('button[type="submit"]');
    this.authModeToggleButton = page.getByTestId('btn-switch-mode');
    this.authAlert = new AlertBanner(this.authForm);
  }

  async waitUntilLoaded(): Promise<void> {
    await expect(this.authForm).toBeVisible();
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.waitUntilLoaded();
  }

  async currentMode(): Promise<AuthMode> {
    const mode = await this.authForm.getAttribute('data-mode');
    return (mode ?? 'login') as AuthMode;
  }

  async switchToMode(mode: AuthMode): Promise<void> {
    if ((await this.currentMode()) !== mode) {
      await this.authModeToggleButton.click();
      await expect(this.authForm).toHaveAttribute('data-mode', mode);
    }
  }

  async fillName(name: string): Promise<void> {
    await this.displayNameInput.fill(name);
  }

  async submit(): Promise<void> {
    await this.authSubmitButton.click();
  }

  /** Registers a brand-new display name and submits. */
  async register(name: string): Promise<void> {
    await this.switchToMode('register');
    await this.fillName(name);
    await this.submit();
  }

  /** Logs in with a display name that has already been registered. */
  async login(name: string): Promise<void> {
    await this.switchToMode('login');
    await this.fillName(name);
    await this.submit();
  }
}
