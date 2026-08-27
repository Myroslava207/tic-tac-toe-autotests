import { GamePage } from '../pages/game.page';
import { ALL_CELL_INDEXES, CellIndex, Mark, WINNING_LINES } from '../data/types';

export type GameOutcome = 'human' | 'computer' | 'draw';

/** Picks which empty cell to play next, given the board's current marks. */
export type MoveStrategy = (marks: Mark[]) => CellIndex;

/** Always plays the first open cell. No strategy at all. */
export const firstEmptyCell: MoveStrategy = (marks) =>
  marks.findIndex((mark) => mark === 'empty') as CellIndex;

/** Finds a cell that would complete a line for the given mark, if one exists. */
function findWinningMove(marks: Mark[], mark: Mark): CellIndex | null {
  for (const line of WINNING_LINES) {
    const values = line.map((index) => marks[index]);
    const matches = values.filter((value) => value === mark).length;
    const empties = values.filter((value) => value === 'empty').length;
    if (matches === 2 && empties === 1) {
      return line.find((index) => marks[index] === 'empty') ?? null;
    }
  }
  return null;
}

/**
 * Plays to win: takes a winning move if one is available, otherwise blocks
 * the computer's winning move, otherwise takes the center, then a corner,
 * then whatever's left.
 *
 * Measured against the live app on 'easy' difficulty, this won for the
 * human 15 out of 15 games sampled, compared to about 80% for
 * `firstEmptyCell`. See docs/test-cases/gameplay.md, case G12.
 */
export const strategicMove: MoveStrategy = (marks) => {
  const ownWin = findWinningMove(marks, 'x');
  if (ownWin !== null) return ownWin;

  const blockOpponent = findWinningMove(marks, 'o');
  if (blockOpponent !== null) return blockOpponent;

  if (marks[4] === 'empty') return 4;

  const openCorner = ([0, 2, 6, 8] as const).find((index) => marks[index] === 'empty');
  if (openCorner !== undefined) return openCorner;

  return firstEmptyCell(marks);
};

/**
 * Plays to lose on purpose: never takes its own winning move, never blocks
 * the computer's winning move, otherwise plays the first open cell.
 *
 * Measured against the live app on 'easy' difficulty, this let the computer
 * win 11 out of 15 games sampled, compared to about 20% for
 * `firstEmptyCell`. See docs/test-cases/gameplay.md, case G13.
 */
export const concedingMove: MoveStrategy = (marks) => {
  const ownWin = findWinningMove(marks, 'x');
  const opponentWin = findWinningMove(marks, 'o');
  const avoid = new Set([ownWin, opponentWin].filter((index): index is CellIndex => index !== null));

  const openNonDecidingCell = ALL_CELL_INDEXES.find((index) => marks[index] === 'empty' && !avoid.has(index));
  return openNonDecidingCell ?? firstEmptyCell(marks);
};

/**
 * Plays one cell at a time, turn by turn, using `pickMove` to choose the
 * human's move each turn, until the board is full or a line is completed.
 * Then reports who, if anyone, won.
 *
 * Defaults to `firstEmptyCell`: for tests that just need a finished game and
 * don't care who wins (see docs/test-cases/gameplay.md, cases G4 and G14),
 * there's no reason to play strategically. We still treat the computer's
 * move-selection logic as a black box on purpose; it isn't part of the
 * SUT's public contract, and even the human's own strategy here can't
 * force a guaranteed outcome (see `playUntilOutcome` for why).
 */
export async function playUntilGameOver(
  gamePage: GamePage,
  pickMove: MoveStrategy = firstEmptyCell,
): Promise<GameOutcome> {
  for (let attempt = 0; attempt < 9; attempt += 1) {
    if ((await gamePage.board.winningCells()).length > 0) break;

    const marks = await gamePage.board.allMarks();
    if (!marks.includes('empty')) break;

    await gamePage.playAndWaitForOpponent(pickMove(marks));
  }

  const winningCells = await gamePage.board.winningCells();
  if (winningCells.length > 0) {
    const winningMark = await gamePage.board.markAt(winningCells[0]);
    return winningMark === 'x' ? 'human' : 'computer';
  }
  return 'draw';
}

/**
 * Keeps playing full games, resetting with New Game between attempts, until
 * one reaches `targetOutcome`. Gives up after `maxAttempts`.
 *
 * Some tests need a specific outcome, like "the computer wins", instead of
 * "whatever happens, happens". Playing strategically (see `strategicMove`
 * and `concedingMove`) makes the target outcome far more likely per
 * attempt, but not a guarantee: measured against the live app, the exact
 * same human strategy produced different outcomes across repeated games,
 * which means the computer's move choice isn't fully predictable. There is
 * no fixed sequence of moves that's certain to force a specific result. So
 * this keeps retrying real games instead, up to `maxAttempts`, with that
 * cap sized from the measured hit rate for whichever `pickMove` strategy is
 * passed in. See docs/test-cases/gameplay.md (cases G12 and G13) for the
 * exact numbers behind each call site's cap.
 */
export async function playUntilOutcome(
  gamePage: GamePage,
  targetOutcome: GameOutcome,
  maxAttempts: number,
  pickMove: MoveStrategy = firstEmptyCell,
): Promise<void> {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const outcome = await playUntilGameOver(gamePage, pickMove);
    if (outcome === targetOutcome) return;
    if (attempt < maxAttempts) {
      await gamePage.startNewGame();
    }
  }
  throw new Error(
    `playUntilOutcome: did not reach outcome "${targetOutcome}" in ${maxAttempts} attempts. ` +
      "Either the opponent AI's behavior has changed enough to need a higher cap, or something is broken.",
  );
}
