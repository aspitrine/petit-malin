import { describe, expect, it } from 'vitest';

import { cellKey, DIRECTIONS, step } from '@/features/exercises/domain/grid';
import { DIFFICULTIES, type Difficulty, type Position } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { MIRROR_LEVELS, mirrorGenerator, reflect } from './mirrorGame';

const generate = (difficulty: Difficulty, seed: number) =>
  mirrorGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);

/** Every cell of the figure is reached from the first one through side-by-side cells. */
function isConnected(cells: readonly Position[]): boolean {
  const keys = new Set(cells.map(cellKey));
  const reached = new Set<string>();
  const queue = cells.slice(0, 1);
  for (let cell = queue.shift(); cell !== undefined; cell = queue.shift()) {
    if (reached.has(cellKey(cell))) continue;
    reached.add(cellKey(cell));
    queue.push(...DIRECTIONS.map((direction) => step(cell, direction)).filter((next) => keys.has(cellKey(next))));
  }
  return reached.size === keys.size;
}

describe('reflect', () => {
  it('mirrors a cell across a vertical line', () => {
    expect(reflect({ col: 1, row: 2 }, { axis: 'vertical', at: 3 })).toEqual({ col: 4, row: 2 });
    expect(reflect({ col: 2, row: 0 }, { axis: 'vertical', at: 3 })).toEqual({ col: 3, row: 0 });
  });

  it('mirrors a cell across a horizontal line', () => {
    expect(reflect({ col: 1, row: 0 }, { axis: 'horizontal', at: 4 })).toEqual({ col: 1, row: 7 });
  });
});

describe('mirrorGenerator', () => {
  it.each(DIFFICULTIES)(
    'draws a connected figure on one side and its mirror image on the other at level %i',
    (difficulty) => {
      const level = MIRROR_LEVELS[difficulty];
      for (const seed of SEEDS) {
        const exercise = generate(difficulty, seed);
        const line = exercise.mirror ?? { axis: 'vertical', at: Number.NaN };
        const coordinate = (cell: Position) => (line.axis === 'vertical' ? cell.col : cell.row);
        expect(level.axes).toContain(line.axis);
        expect(exercise.given.length).toBeGreaterThanOrEqual(level.cells.min);
        expect(exercise.given.length).toBeLessThanOrEqual(level.cells.max);
        expect(new Set(exercise.given.map(cellKey)).size).toBe(exercise.given.length);
        expect(isConnected(exercise.given)).toBe(true);
        expect(exercise.given.every((cell) => coordinate(cell) < line.at)).toBe(true);
        expect(exercise.solution.every((cell) => coordinate(cell) >= line.at)).toBe(true);
        expect(exercise.solution).toEqual(exercise.given.map((cell) => reflect(cell, line)));
      }
    },
  );

  it.each<readonly [Difficulty, number, number]>([
    [1, 4, 4],
    [3, 8, 6],
    [4, 6, 8],
  ])('uses a grid at level %i of %i × %i', (difficulty, cols, rows) => {
    expect(generate(difficulty, 1)).toMatchObject({ cols, rows });
  });

  it('starts the figure against the line, except at level 5', () => {
    const touches = (difficulty: Difficulty, seed: number) => {
      const exercise = generate(difficulty, seed);
      const line = exercise.mirror ?? { axis: 'vertical', at: Number.NaN };
      return exercise.given.some((cell) => (line.axis === 'vertical' ? cell.col : cell.row) === line.at - 1);
    };
    expect(SEEDS.every((seed) => touches(2, seed))).toBe(true);
    expect(SEEDS.some((seed) => !touches(5, seed))).toBe(true);
  });

  it('mixes vertical and horizontal lines at level 5', () => {
    const axes = new Set(SEEDS.map((seed) => generate(5, seed).mirror?.axis));
    expect(axes).toEqual(new Set(['vertical', 'horizontal']));
  });

  it('names the figure as its subject so it is never asked twice', () => {
    expect(generate(2, 3).subject).toMatch(/^vertical( \d+,\d+)+$/);
  });
});
