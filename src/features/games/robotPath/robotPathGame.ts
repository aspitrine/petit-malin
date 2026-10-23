import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { shortestPath, samePosition, type Grid } from '@/features/exercises/domain/grid';
import type { Difficulty, PathExercise, Position } from '@/features/exercises/domain/types';
import { randomInt, sample, type RandomSource } from '@/shared/lib/random';

interface RobotLevel {
  readonly size: number;
  readonly obstacles: number;
  readonly minDistance: number;
  /** Extra moves allowed beyond the shortest path: a small margin for exploration. */
  readonly slack: number;
}

export const ROBOT_LEVELS: Record<Difficulty, RobotLevel> = {
  1: { size: 3, obstacles: 0, minDistance: 2, slack: 2 },
  2: { size: 4, obstacles: 1, minDistance: 3, slack: 2 },
  3: { size: 4, obstacles: 3, minDistance: 4, slack: 2 },
  4: { size: 5, obstacles: 5, minDistance: 5, slack: 1 },
  5: { size: 6, obstacles: 7, minDistance: 7, slack: 1 },
};

const MAX_ATTEMPTS = 200;

function allCells(size: number): Position[] {
  return Array.from({ length: size * size }, (_, index) => ({ col: index % size, row: Math.floor(index / size) }));
}

function randomCell(random: RandomSource, size: number): Position {
  return { col: randomInt(random, 0, size - 1), row: randomInt(random, 0, size - 1) };
}

export const robotPathGenerator: ExerciseGenerator<PathExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): PathExercise {
    const level = ROBOT_LEVELS[difficulty];

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const start = randomCell(random, level.size);
      const target = randomCell(random, level.size);
      const free = allCells(level.size).filter((cell) => !samePosition(cell, start) && !samePosition(cell, target));
      const grid: Grid = { cols: level.size, rows: level.size, obstacles: sample(random, free, level.obstacles) };
      const path = shortestPath(grid, start, target);

      if (path && path.length >= level.minDistance) {
        return {
          kind: 'path',
          instruction: "Programme le robot pour qu'il attrape l'étoile !",
          cols: grid.cols,
          rows: grid.rows,
          start,
          target,
          obstacles: grid.obstacles,
          maxMoves: path.length + level.slack,
        };
      }
    }
    throw new Error('Unable to generate a solvable robot path');
  },
};
