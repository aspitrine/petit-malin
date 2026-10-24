import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { robotDemonstration } from '@/features/exercises/domain/code/demonstration';
import { labelCells } from '@/features/exercises/domain/code/labels';
import { DIRECTIONS, isInside, samePosition, step, type Grid } from '@/features/exercises/domain/grid';
import type { ChoiceExercise, Difficulty, Direction, Position } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import { arrow, board, keyword, line, program, type ProgramLine } from '@/shared/visual/visual';

/** `times` arrows in a row; written "3 fois →" from level 4. */
export interface Block {
  readonly direction: Direction;
  readonly times: number;
}

interface Level {
  readonly cols: number;
  readonly rows: number;
  readonly blocks: readonly [number, number];
  readonly maxTimes: number;
}

const LEVELS: Record<Difficulty, Level> = {
  1: { cols: 4, rows: 3, blocks: [2, 2], maxTimes: 1 },
  2: { cols: 5, rows: 4, blocks: [3, 4], maxTimes: 1 },
  3: { cols: 5, rows: 5, blocks: [5, 6], maxTimes: 1 },
  4: { cols: 5, rows: 5, blocks: [2, 2], maxTimes: 3 },
  5: { cols: 6, rows: 5, blocks: [3, 3], maxTimes: 3 },
};

const MIRROR_X: Record<Direction, Direction> = { left: 'right', right: 'left', up: 'up', down: 'down' };
const MIRROR_Y: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'left', right: 'right' };

/** Follows the blocks on an empty board; null when the robot would fall off. */
export function follow(grid: Grid, start: Position, blocks: readonly Block[]): Position | null {
  let position = start;
  for (const block of blocks) {
    for (let index = 0; index < block.times; index++) {
      position = step(position, block.direction);
      if (!isInside(grid, position)) return null;
    }
  }
  return position;
}

export function programLines(blocks: readonly Block[], repeated: boolean): ProgramLine[] {
  return repeated
    ? blocks.map((block) => line(0, keyword(`${block.times} fois`), arrow(block.direction)))
    : [line(0, ...blocks.map((block) => arrow(block.direction)))];
}

function attempt(random: RandomSource, level: Level): ChoiceExercise | null {
  const grid = { cols: level.cols, rows: level.rows, obstacles: [] };
  const start = { col: randomInt(random, 0, level.cols - 1), row: randomInt(random, 0, level.rows - 1) };
  const blocks: Block[] = Array.from({ length: randomInt(random, ...level.blocks) }, () => ({
    direction: pick(random, DIRECTIONS),
    times: randomInt(random, level.maxTimes > 1 ? 2 : 1, level.maxTimes),
  }));
  const end = follow(grid, start, blocks);
  if (!end || samePosition(end, start)) return null;
  const mistakes = [
    blocks.map((block) => ({ ...block, direction: MIRROR_X[block.direction] })),
    blocks.map((block) => ({ ...block, direction: MIRROR_Y[block.direction] })),
    blocks.slice(0, -1),
    blocks.map((block, index) => (index === blocks.length - 1 ? { ...block, times: block.times + 1 } : block)),
    blocks.map((block, index) => (index === 0 ? { ...block, times: Math.max(1, block.times - 1) } : block)),
  ];
  const wrong = mistakes
    .map((mistake) => follow(grid, start, mistake))
    .filter((cell): cell is Position => cell !== null && !samePosition(cell, start));
  if (new Set(wrong.filter((cell) => !samePosition(cell, end)).map((cell) => `${cell.col},${cell.row}`)).size < 2) {
    return null;
  }
  const labelled = labelCells(random, end, wrong, 3);
  const trail = [start];
  const decisions: { line: number; caption: string }[] = [];
  let position = start;
  const names: Record<Direction, string> = {
    up: 'vers le haut',
    down: 'vers le bas',
    right: 'à droite',
    left: 'à gauche',
  };
  for (const [index, block] of blocks.entries()) {
    for (let repeat = 0; repeat < block.times; repeat++) {
      position = step(position, block.direction);
      trail.push(position);
      decisions.push({
        line: level.maxTimes > 1 ? index : 0,
        caption: `On avance ${names[block.direction]} : pas ${repeat + 1} sur ${block.times}.`,
      });
    }
  }
  return {
    kind: 'choice',
    instruction: 'Le robot suit le programme. Sur quelle case arrive-t-il ?',
    prompt: [
      program(programLines(blocks, level.maxTimes > 1)),
      board({ cols: level.cols, rows: level.rows, robot: start, rocks: [], paint: [], labels: labelled.labels }),
    ],
    options: labelled.options,
    correctOptionId: labelled.correctOptionId,
    demonstration: robotDemonstration(
      { cols: level.cols, rows: level.rows, rocks: [], paint: [], labels: labelled.labels },
      trail,
      programLines(blocks, level.maxTimes > 1),
      decisions,
    ),
    subject: JSON.stringify([start, blocks]),
  };
}

/** Read a program before writing one: run it in your head and predict where the robot stops. */
export const readProgramGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    for (let tries = 0; tries < 1000; tries++) {
      const exercise = attempt(random, LEVELS[difficulty]);
      if (exercise) return exercise;
    }
    throw new Error('No program to read');
  },
};
