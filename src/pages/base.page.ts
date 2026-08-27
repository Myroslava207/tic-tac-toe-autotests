import { Page } from '@playwright/test';
import { AppHeader } from '../components/app-header.component';

/**
 * Common ground for every screen: the Page handle and the always-present
 * header chrome (language/theme). Concrete pages extend this and add only
 * what is unique to their screen (Open/Closed: extend, don't modify).
 */
export abstract class BasePage {
  readonly header: AppHeader;

  constructor(readonly page: Page) {
    this.header = new AppHeader(page);
  }

  /** Every page object commits to a way of confirming its own screen is showing. */
  abstract waitUntilLoaded(): Promise<void>;
}
