import { Locator, Page, expect } from '@playwright/test';
import { GameStatus } from '../data/types';

/**
 * The pill above the board that announces whose turn it is / the outcome.
 * Its `data-status` attribute drives the CSS in the SUT (human/computer/
 * computer-thinking/draw), so it doubles as the most reliable state hook
 * for waiting on the computer opponent's move.
 */
export class StatusBar {
  readonly statusPill: Locator;

  constructor(page: Page) {
    this.statusPill = page.getByTestId('status');
  }

  async text(): Promise<string> {
    return (await this.statusPill.textContent())?.trim() ?? '';
  }

  async status(): Promise<GameStatus | null> {
    return this.statusPill.getAttribute('data-status') as Promise<GameStatus | null>;
  }

  async expectStatus(status: GameStatus): Promise<void> {
    await expect(this.statusPill).toHaveAttribute('data-status', status);
  }

  /** Checks the actual visible message, not just the internal `data-status` value. */
  async expectText(text: string): Promise<void> {
    await expect(this.statusPill).toHaveText(text);
  }

  async isThinking(): Promise<boolean> {
    return (await this.status()) === 'computer-thinking';
  }

  /** Waits until the "computer is thinking" indicator, if showing, has cleared. */
  async expectNotThinking(): Promise<void> {
    await expect(this.statusPill).not.toHaveAttribute('data-status', 'computer-thinking');
  }
}
