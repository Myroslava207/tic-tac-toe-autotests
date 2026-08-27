import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { NavigationBar } from '../components/navigation-bar.component';
import { BoardComponent } from '../components/board.component';
import { StatusBar } from '../components/status-bar.component';
import { CellIndex, Difficulty } from '../data/types';

/**
 * The main "Play" screen. It's built from the board, the status pill, and
 * the shared nav, instead of re-declaring their locators here. This class
 * only owns what's unique to the game screen (Single Responsibility).
 */
export class GamePage extends BasePage {
  readonly navigationBar: NavigationBar;
  readonly board: BoardComponent;
  readonly statusBar: StatusBar;
  readonly difficultySelect: Locator;
  readonly newGameButton: Locator;
  readonly hintButton: Locator;

  constructor(page: Page) {
    super(page);
    this.navigationBar = new NavigationBar(page);
    this.board = new BoardComponent(page);
    this.statusBar = new StatusBar(page);
    this.difficultySelect = page.getByRole('combobox', { name: /difficulty/i });
    this.newGameButton = page.getByRole('button', { name: /new game/i });
    this.hintButton = page.getByTestId('btn-hint');
  }

  async waitUntilLoaded(): Promise<void> {
    await expect(this.board.boardGrid).toBeVisible();
  }

  async setDifficulty(level: Difficulty): Promise<void> {
    await this.difficultySelect.selectOption(level);
  }

  async getDifficulty(): Promise<Difficulty> {
    return this.difficultySelect.inputValue() as Promise<Difficulty>;
  }

  async startNewGame(): Promise<void> {
    await this.newGameButton.click();
    await this.board.expectMarkAt(0, 'empty');
  }

  /**
   * Clicks Hint and waits for the highlight to actually appear before
   * returning. Clicking alone isn't enough proof the hint has shown up.
   */
  async requestHint(): Promise<void> {
    await this.hintButton.click();
    await expect
      .poll(async () => (await this.board.hintedCells()).length > 0)
      .toBe(true);
  }

  private async filledCellCount(): Promise<number> {
    return (await this.board.allMarks()).filter((mark) => mark !== 'empty').length;
  }

  /**
   * Plays a human move and waits for the computer's reply, so the board is
   * fully settled before the next assertion or move.
   *
   * This waits in two steps on purpose. A single check right after the
   * click, like "status is not computer-thinking", is not safe on its own.
   * It can pass on a leftover reading from before the click, before the
   * status has even switched to computer-thinking. So step one waits for
   * some real change first: the thinking indicator showing up, a new mark
   * appearing, or the game ending right on the human's move. Step two then
   * confirms any thinking phase has also finished.
   */
  async playAndWaitForOpponent(index: CellIndex): Promise<void> {
    const filledBefore = await this.filledCellCount();

    await this.board.click(index);

    await expect
      .poll(async () => (await this.statusBar.isThinking()) || (await this.filledCellCount()) > filledBefore)
      .toBe(true);
    await this.statusBar.expectNotThinking();
  }
}
