import { describe, expect, it } from 'vitest';

import type { Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { mentalMathPlusGenerator } from './mentalMathPlusGame';

const generate = (difficulty: Difficulty, seed: number) =>
  mentalMathPlusGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const decimal = (written: string) => Number(written.replace(/\s/g, '').replace(',', '.'));

describe('mentalMathPlusGenerator', () => {
  it.each<readonly [Difficulty]>([[1], [2], [3]])('computes the operation at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      const read = capture(
        exercise.instruction,
        /Combien font (?<left>[\d\s]+) (?<operator>fois|divisé par) (?<right>\d+) \?/u,
      );
      const [left, right] = [decimal(read('left')), Number(read('right'))];
      const expected = read('operator') === 'fois' ? left * right : left / right;
      expect(decimal(exercise.correctOptionId)).toBeCloseTo(expected, 6);
    }
  });

  it.each<readonly [Difficulty, RegExp]>([
    [2, /fois (5|25) \?/u],
    [3, /fois (9|11) \?/u],
  ])('trains the right factors at level %i', (difficulty, factor) => {
    for (const seed of SEEDS) {
      expect(generate(difficulty, seed).instruction).toMatch(factor);
    }
  });

  it.each<readonly [Difficulty, RegExp]>([
    [4, /multiple de (?<n>\d+)/u],
    [5, /divisible par (?<n>\d+)/u],
  ])('offers exactly one multiple at level %i', (difficulty, pattern) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      const divisor = Number(capture(exercise.instruction, pattern)('n'));
      const fitting = exercise.options.filter((option) => decimal(option.id) % divisor === 0);
      expect(fitting.map((option) => option.id)).toEqual([exercise.correctOptionId]);
    }
  });
});
