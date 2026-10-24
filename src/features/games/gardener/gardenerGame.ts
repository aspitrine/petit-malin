import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { isCodeSolution } from '@/features/exercises/domain/code/program';
import { cellKey, DIRECTIONS, isInside, step } from '@/features/exercises/domain/grid';
import type { CodeExercise, CodeInstruction, Difficulty, Direction, Position } from '@/features/exercises/domain/types';
import { pick, randomInt, sample, type RandomSource } from '@/shared/lib/random';

interface Level {
  readonly cols: number;
  readonly rows: number;
  readonly slides: number;
  /** The star sits one step after the last slide: a plain arrow is needed too. */
  readonly finalStep: boolean;
}

const LEVELS: Record<Difficulty, Level> = {
  1: { cols: 5, rows: 4, slides: 1, finalStep: false },
  2: { cols: 5, rows: 5, slides: 2, finalStep: false },
  3: { cols: 6, rows: 5, slides: 3, finalStep: false },
  4: { cols: 6, rows: 6, slides: 3, finalStep: true },
  5: { cols: 7, rows: 6, slides: 4, finalStep: true },
};

const PERPENDICULAR: Record<Direction, readonly Direction[]> = {
  up: ['left', 'right'],
  down: ['left', 'right'],
  left: ['up', 'down'],
  right: ['up', 'down'],
};

const ahead = (from: Position, direction: Direction, count: number): Position[] => {
  const cells: Position[] = [];
  let position = from;
  for (let index = 0; index < count; index++) {
    position = step(position, direction);
    cells.push(position);
  }
  return cells;
};

/**
 * Draws a winding garden path, one slide at a time: each slide stops on the edge of the board
 * or in front of a rock placed there on purpose.
 */
function attempt(random: RandomSource, level: Level): CodeExercise | null {
  const grid = { cols: level.cols, rows: level.rows, obstacles: [] };
  const start = { col: randomInt(random, 0, level.cols - 1), row: randomInt(random, 0, level.rows - 1) };
  const path = new Set([cellKey(start)]);
  const rocks = new Map<string, Position>();
  const main: CodeInstruction[] = [];
  let position = start;
  let previous: Direction | null = null;
  for (let index = 0; index < level.slides; index++) {
    const direction: Direction = pick(random, previous ? PERPENDICULAR[previous] : DIRECTIONS);
    let room = 0;
    for (
      let next = step(position, direction);
      isInside(grid, next) && !rocks.has(cellKey(next));
      next = step(next, direction)
    ) {
      room++;
    }
    if (room < 2) return null;
    const length = randomInt(random, 2, room);
    const cells = ahead(position, direction, length);
    const end = cells[cells.length - 1] ?? position;
    const stop = step(end, direction);
    if (isInside(grid, stop)) {
      if (path.has(cellKey(stop))) return null;
      rocks.set(cellKey(stop), stop);
    }
    for (const cell of cells) path.add(cellKey(cell));
    main.push({ op: 'slide', direction });
    position = end;
    previous = direction;
  }
  if (level.finalStep && previous) {
    const direction = pick(random, PERPENDICULAR[previous]);
    const next = step(position, direction);
    if (!isInside(grid, next) || rocks.has(cellKey(next))) return null;
    // A slide would run past the star: only a plain arrow stops on it.
    const after = step(next, direction);
    if (!isInside(grid, after) || rocks.has(cellKey(after))) return null;
    main.push({ op: 'step', direction });
    position = next;
    path.add(cellKey(next));
  }
  const free = Array.from({ length: level.cols * level.rows }, (_, index) => ({
    col: index % level.cols,
    row: Math.floor(index / level.cols),
  })).filter((cell) => !path.has(cellKey(cell)) && !rocks.has(cellKey(cell)));
  const decoration = sample(random, free, Math.min(free.length, randomInt(random, 1, 3)));
  const exercise: CodeExercise = {
    kind: 'code',
    scenery: 'garden',
    instruction: 'Amène le robot jusqu’à la fleur. Le bloc « jusqu’au bout » avance tant que le chemin est libre.',
    cols: level.cols,
    rows: level.rows,
    start,
    target: position,
    obstacles: [...rocks.values(), ...decoration],
    blocks: level.finalStep ? ['step', 'slide'] : ['slide'],
    maxMain: main.length,
    maxProcedure: 0,
    solution: { main, procedure: [] },
  };
  const distance = Math.abs(start.col - position.col) + Math.abs(start.row - position.row);
  // Too close: plain arrows would be enough, and the loop would be useless.
  if (distance <= main.length || !isCodeSolution(exercise, exercise.solution)) return null;
  return { ...exercise, subject: JSON.stringify([start, position, exercise.obstacles]) };
}

/** "Jusqu'au bout": a loop that runs while the road is free, so a long path takes few blocks. */
export const gardenerGenerator: ExerciseGenerator<CodeExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): CodeExercise {
    for (let tries = 0; tries < 2000; tries++) {
      const exercise = attempt(random, LEVELS[difficulty]);
      if (exercise) return exercise;
    }
    throw new Error('No garden path found');
  },
};
