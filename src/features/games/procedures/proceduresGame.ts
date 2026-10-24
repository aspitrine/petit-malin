import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { isCodeSolution } from '@/features/exercises/domain/code/program';
import { cellKey, DIRECTIONS, step } from '@/features/exercises/domain/grid';
import type { CodeExercise, CodeInstruction, Difficulty, Direction, Position } from '@/features/exercises/domain/types';
import { pick, randomInt, sample, type RandomSource } from '@/shared/lib/random';

interface Level {
  readonly motif: number;
  readonly repeats: number;
  /** Arrows to play before the repeated motif. */
  readonly prefix: number;
}

const LEVELS: Record<Difficulty, Level> = {
  1: { motif: 2, repeats: 2, prefix: 0 },
  2: { motif: 2, repeats: 3, prefix: 0 },
  3: { motif: 3, repeats: 3, prefix: 0 },
  4: { motif: 3, repeats: 3, prefix: 1 },
  5: { motif: 4, repeats: 3, prefix: 1 },
};

const MAX_SIDE = 7;

const OPPOSITE: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' };

function randomMoves(random: RandomSource, count: number): Direction[] {
  const moves: Direction[] = [];
  for (let index = 0; index < count; index++) {
    const before = moves[index - 1];
    moves.push(
      pick(
        random,
        DIRECTIONS.filter((direction) => before === undefined || direction !== OPPOSITE[before]),
      ),
    );
  }
  return moves;
}

const toSteps = (directions: readonly Direction[]): CodeInstruction[] =>
  directions.map((direction) => ({ op: 'step', direction }));

function attempt(random: RandomSource, level: Level): CodeExercise | null {
  const motif = randomMoves(random, level.motif);
  const prefix = randomMoves(random, level.prefix);
  const moves = [...prefix, ...Array.from({ length: level.repeats }, () => motif).flat()];
  const cells: Position[] = [{ col: 0, row: 0 }];
  for (const move of moves) cells.push(step(cells[cells.length - 1] ?? { col: 0, row: 0 }, move));
  if (new Set(cells.map(cellKey)).size !== cells.length) return null;

  const cols = cells.map((cell) => cell.col);
  const rows = cells.map((cell) => cell.row);
  const width = Math.max(...cols) - Math.min(...cols) + 1;
  const height = Math.max(...rows) - Math.min(...rows) + 1;
  const side = {
    cols: Math.max(width + randomInt(random, 0, 1), 4),
    rows: Math.max(height + randomInt(random, 0, 1), 4),
  };
  if (side.cols > MAX_SIDE || side.rows > MAX_SIDE) return null;
  const shift = {
    col: randomInt(random, 0, side.cols - width) - Math.min(...cols),
    row: randomInt(random, 0, side.rows - height) - Math.min(...rows),
  };
  const placed = cells.map((cell) => ({ col: cell.col + shift.col, row: cell.row + shift.row }));
  const start = placed[0] ?? { col: 0, row: 0 };
  const target = placed[placed.length - 1] ?? start;
  const path = new Set(placed.map(cellKey));
  const free = Array.from({ length: side.cols * side.rows }, (_, index) => ({
    col: index % side.cols,
    row: Math.floor(index / side.cols),
  })).filter((cell) => !path.has(cellKey(cell)));

  const main: CodeInstruction[] = [
    ...toSteps(prefix),
    ...Array.from({ length: level.repeats }, (): CodeInstruction => ({ op: 'call' })),
  ];
  const exercise: CodeExercise = {
    kind: 'code',
    scenery: 'workshop',
    instruction: 'Écris le motif qui se répète dans P1, puis appelle P1 dans le programme.',
    ...side,
    start,
    target,
    obstacles: sample(random, free, Math.min(free.length, randomInt(random, 2, 4))),
    blocks: ['step', 'call'],
    maxMain: main.length,
    maxProcedure: level.motif,
    solution: { main, procedure: toSteps(motif) },
  };
  const distance = Math.abs(start.col - target.col) + Math.abs(start.row - target.row);
  // Too close: arrows alone would fit in the program, and P1 would be useless.
  if (distance <= exercise.maxMain || !isCodeSolution(exercise, exercise.solution)) return null;
  return { ...exercise, subject: JSON.stringify([start, target, motif]) };
}

/** Lightbot's procedures: a motif written once in P1 and called several times. */
export const proceduresGenerator: ExerciseGenerator<CodeExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): CodeExercise {
    for (let tries = 0; tries < 500; tries++) {
      const exercise = attempt(random, LEVELS[difficulty]);
      if (exercise) return exercise;
    }
    throw new Error('No staircase found');
  },
};
