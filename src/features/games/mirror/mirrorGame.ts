import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { cellKey, growCells } from '@/features/exercises/domain/grid';
import type { Axis, Difficulty, GridExercise, MirrorLine, Position } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';

interface MirrorLevel {
  readonly cols: number;
  readonly rows: number;
  readonly axes: readonly Axis[];
  readonly cells: { readonly min: number; readonly max: number };
  /** The figure starts against the line; at the last level it may stand away from it. */
  readonly touchesLine: boolean;
}

/** Vertical line first (the one children meet first), then horizontal, then both on a bigger grid. */
export const MIRROR_LEVELS: Record<Difficulty, MirrorLevel> = {
  1: { cols: 4, rows: 4, axes: ['vertical'], cells: { min: 2, max: 3 }, touchesLine: true },
  2: { cols: 6, rows: 5, axes: ['vertical'], cells: { min: 3, max: 5 }, touchesLine: true },
  3: { cols: 8, rows: 6, axes: ['vertical'], cells: { min: 5, max: 8 }, touchesLine: true },
  4: { cols: 6, rows: 8, axes: ['horizontal'], cells: { min: 5, max: 8 }, touchesLine: true },
  5: { cols: 8, rows: 8, axes: ['vertical', 'horizontal'], cells: { min: 7, max: 10 }, touchesLine: false },
};

/** Image of a cell in the mirror. */
export function reflect(cell: Position, line: MirrorLine): Position {
  switch (line.axis) {
    case 'vertical':
      return { col: 2 * line.at - 1 - cell.col, row: cell.row };
    case 'horizontal':
      return { col: cell.col, row: 2 * line.at - 1 - cell.row };
  }
}

interface Board {
  readonly cols: number;
  readonly rows: number;
  readonly line: MirrorLine;
}

/** The figure is drawn left of a vertical line, above a horizontal one. */
function isOnFigureSide(cell: Position, { cols, rows, line }: Board): boolean {
  const width = line.axis === 'vertical' ? line.at : cols;
  const height = line.axis === 'horizontal' ? line.at : rows;
  return cell.col >= 0 && cell.row >= 0 && cell.col < width && cell.row < height;
}

function firstCell(random: RandomSource, board: Board, touchesLine: boolean): Position {
  const { cols, rows, line } = board;
  // Away from the line, the figure starts at least one cell before it.
  const nearest = touchesLine ? line.at - 1 : randomInt(random, 0, line.at - 2);
  return line.axis === 'vertical'
    ? { col: nearest, row: randomInt(random, 0, rows - 1) }
    : { col: randomInt(random, 0, cols - 1), row: nearest };
}

/** A connected figure on the left of (or above) the line. */
export const growFigure = (random: RandomSource, board: Board, count: number, touchesLine: boolean): Position[] =>
  growCells(random, firstCell(random, board, touchesLine), count, (cell) => isOnFigureSide(cell, board));

const INSTRUCTION: Record<Axis, string> = {
  vertical: "Colorie les cases pour compléter la figure de l'autre côté du miroir rouge.",
  horizontal: 'Colorie les cases pour compléter la figure sous le miroir rouge.',
};

export const mirrorGenerator: ExerciseGenerator<GridExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): GridExercise {
    const level = MIRROR_LEVELS[difficulty];
    const axis = pick(random, level.axes);
    const line: MirrorLine = { axis, at: (axis === 'vertical' ? level.cols : level.rows) / 2 };
    const board: Board = { cols: level.cols, rows: level.rows, line };
    const given = growFigure(random, board, randomInt(random, level.cells.min, level.cells.max), level.touchesLine);
    const keys = given.map(cellKey).sort((a, b) => a.localeCompare(b));
    return {
      kind: 'grid',
      instruction: INSTRUCTION[axis],
      subject: `${axis} ${keys.join(' ')}`,
      cols: level.cols,
      rows: level.rows,
      given,
      solution: given.map((cell) => reflect(cell, line)),
      mirror: line,
    };
  },
};
