import { Locator, Page, expect } from '@playwright/test';
import { ALL_CELL_INDEXES, CellIndex, Mark } from '../data/types';

/**
 * The 3x3 board. Cells are addressed by index 0-8, left-to-right / top-to-bottom,
 * matching the SUT's own `data-testid="cell-<i>"` / `data-index` scheme.
 */
export class BoardComponent {
  readonly boardGrid: Locator;

  constructor(private readonly page: Page) {
    this.boardGrid = page.getByTestId('board');
  }

  cell(index: CellIndex): Locator {
    return this.page.getByTestId(`cell-${index}`);
  }

  async click(index: CellIndex): Promise<void> {
    await this.cell(index).click();
  }

  async markAt(index: CellIndex): Promise<Mark> {
    const state = await this.cell(index).getAttribute('data-state');
    return (state ?? 'empty') as Mark;
  }

  async allMarks(): Promise<Mark[]> {
    return Promise.all(ALL_CELL_INDEXES.map((index) => this.markAt(index)));
  }

  async isEmpty(index: CellIndex): Promise<boolean> {
    return (await this.markAt(index)) === 'empty';
  }

  async isDisabled(index: CellIndex): Promise<boolean> {
    return this.cell(index).isDisabled();
  }

  async isHighlightedAsWinning(index: CellIndex): Promise<boolean> {
    const classes = (await this.cell(index).getAttribute('class')) ?? '';
    return classes.split(/\s+/).includes('is-win');
  }

  async isHighlightedAsHint(index: CellIndex): Promise<boolean> {
    const classes = (await this.cell(index).getAttribute('class')) ?? '';
    return classes.split(/\s+/).includes('is-hint');
  }

  async winningCells(): Promise<CellIndex[]> {
    const flags = await Promise.all(ALL_CELL_INDEXES.map((index) => this.isHighlightedAsWinning(index)));
    return ALL_CELL_INDEXES.filter((_, i) => flags[i]);
  }

  async hintedCells(): Promise<CellIndex[]> {
    const flags = await Promise.all(ALL_CELL_INDEXES.map((index) => this.isHighlightedAsHint(index)));
    return ALL_CELL_INDEXES.filter((_, i) => flags[i]);
  }

  async expectMarkAt(index: CellIndex, mark: Mark): Promise<void> {
    await expect(this.cell(index)).toHaveAttribute('data-state', mark);
  }
}
