export type Difficulty = 'easy' | 'medium' | 'hard';

export type Language = 'en' | 'fa';

export type Theme = 'light' | 'dark';

export type Mark = 'x' | 'o' | 'empty';

/**
 * Mirrors the SUT's `data-status` attribute on the status pill. Confirmed by
 * watching the live app; static analysis alone could not tell us these values
 * for certain (see docs/ANALYSIS_NOTES.md):
 * - 'your-turn': it's the human's move
 * - 'computer-thinking': the computer is calculating its move
 * - 'human': game over, the human won ("You win!")
 * - 'computer': game over, the computer won ("Computer wins.")
 * - 'draw': game over, no winner
 */
export type GameStatus = 'your-turn' | 'computer-thinking' | 'human' | 'computer' | 'draw';

export type GameResult = 'win' | 'loss' | 'draw';

/** A board cell index, 0 (top-left) through 8 (bottom-right), read left-to-right, top-to-bottom. */
export type CellIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export const ALL_CELL_INDEXES: CellIndex[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/** The eight winning lines on a 3x3 board, expressed as cell index triples. */
export const WINNING_LINES: readonly [CellIndex, CellIndex, CellIndex][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
