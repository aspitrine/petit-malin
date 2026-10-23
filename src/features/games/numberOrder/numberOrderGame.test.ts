import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { numberOrderGenerator } from './numberOrderGame';

const generate = (difficulty: Difficulty, seed: number) =>
  numberOrderGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const valueOf = (written: string) => Number(written.replace(/\s/gu, ''));

describe('numberOrderGenerator', () => {
  it.each(DIFFICULTIES)('sorts different numbers in the asked direction at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      const values = exercise.solution.map(valueOf);
      expect(new Set(values).size).toBe(values.length);
      const increasing = exercise.separator === '<';
      expect(exercise.instruction).toBe(
        increasing
          ? 'Range les nombres du plus petit au plus grand.'
          : 'Range les nombres du plus grand au plus petit.',
      );
      const expected = [...values].sort((a, b) => (increasing ? a - b : b - a));
      expect(values).toEqual(expected);
    }
  });

  it.each<readonly [Difficulty, number, number, number]>([
    [1, 3, 1, 99],
    [2, 4, 10, 99],
    [3, 4, 100, 999],
    [4, 5, 10, 999],
    [5, 5, 1000, 9999],
  ])('level %i orders %i numbers between %i and %i', (difficulty, count, min, max) => {
    for (const seed of SEEDS) {
      const values = generate(difficulty, seed).solution.map(valueOf);
      expect(values).toHaveLength(count);
      expect(Math.min(...values)).toBeGreaterThanOrEqual(min);
      expect(Math.max(...values)).toBeLessThanOrEqual(max);
    }
  });

  it('only asks for increasing order at levels 1 and 2', () => {
    for (const seed of SEEDS) {
      expect(generate(1, seed).separator).toBe('<');
      expect(generate(2, seed).separator).toBe('<');
    }
  });

  it('writes thousands with a separator', () => {
    expect(generate(5, 1).solution.every((written) => written.includes(' '))).toBe(true);
  });
});
