import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { NavigationBar } from '../components/navigation-bar.component';
import { GameResult } from '../data/types';

/** The History screen: a table of past games, or an empty-state message. */
export class HistoryPage extends BasePage {
  readonly navigationBar: NavigationBar;
  readonly historyTable: Locator;
  readonly historyRows: Locator;
  readonly emptyHistoryMessage: Locator;
  readonly clearHistoryButton: Locator;

  constructor(page: Page) {
    super(page);
    this.navigationBar = new NavigationBar(page);
    this.historyTable = page.getByTestId('history-table');
    this.historyRows = this.historyTable.locator('tbody tr');
    this.emptyHistoryMessage = page.getByTestId('history-empty');
    this.clearHistoryButton = page.getByTestId('btn-clear-history');
  }

  async waitUntilLoaded(): Promise<void> {
    await expect(this.historyTable.or(this.emptyHistoryMessage)).toBeVisible();
  }

  async isHistoryEmpty(): Promise<boolean> {
    return this.emptyHistoryMessage.isVisible();
  }

  async historyRowCount(): Promise<number> {
    if (await this.isHistoryEmpty()) return 0;
    return this.historyRows.count();
  }

  rowAt(index: number): Locator {
    return this.historyRows.nth(index);
  }

  async resultAt(rowIndex: number): Promise<GameResult | null> {
    return this.rowAt(rowIndex).getAttribute('data-result') as Promise<GameResult | null>;
  }

  async dateAt(rowIndex: number): Promise<string> {
    const text = await this.rowAt(rowIndex).getByTestId(`history-date-${rowIndex}`).textContent();
    return (text ?? '').trim();
  }

  /** Confirms the SUT's native `confirm()` dialog ("Clear all game history?") and waits for the empty state. */
  async clearHistory(): Promise<void> {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.clearHistoryButton.click();
    await expect(this.emptyHistoryMessage).toBeVisible();
  }
}
