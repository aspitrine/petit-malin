import { describe, expect, it } from 'vitest';

import type { Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { divisionGenerator } from './divisionGame';

const generate = (difficulty: Difficulty, seed: number) =>
  divisionGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const plain = (value: string) => Number(value.replace(/\s/g, ''));

function operands(instruction: string): readonly [number, number] {
  const read = capture(instruction, /(?<dividend>[\d\s]*\d) divisé par (?<divisor>\d+)/u);
  return [plain(read('dividend')), Number(read('divisor'))];
}

describe('divisionGenerator', () => {
  it.each<readonly [Difficulty]>([[1], [3]])('divides exactly at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      const [dividend, divisor] = operands(exercise.instruction);
      expect(dividend % divisor).toBe(0);
      expect(Number(exercise.correctOptionId)).toBe(dividend / divisor);
    }
  });

  it('uses three-digit dividends at level 3', () => {
    for (const seed of SEEDS) {
      const [dividend] = operands(generate(3, seed).instruction);
      expect(dividend).toBeGreaterThanOrEqual(100);
      expect(dividend).toBeLessThanOrEqual(999);
    }
  });

  it('gives the quotient and a remainder smaller than the divisor at level 2', () => {
    for (const seed of SEEDS) {
      const exercise = generate(2, seed);
      const read = capture(exercise.instruction, /Dans (?<dividend>\d+), combien de fois (?<divisor>\d+)/u);
      const [dividend, divisor] = [Number(read('dividend')), Number(read('divisor'))];
      const answer = capture(exercise.correctOptionId, /(?<quotient>\d+) reste (?<rest>\d+)/u);
      expect(Number(answer('quotient'))).toBe(Math.floor(dividend / divisor));
      expect(Number(answer('rest'))).toBe(dividend % divisor);
      expect(Number(answer('rest'))).toBeGreaterThan(0);
    }
  });

  it('estimates the quotient to its first digit at level 4', () => {
    for (const seed of SEEDS) {
      const exercise = generate(4, seed);
      const [dividend, divisor] = operands(exercise.instruction);
      const answer = plain(exercise.correctOptionId);
      expect(Math.abs(answer - dividend / divisor)).toBeLessThanOrEqual(answer / 2);
      expect(String(answer)).toMatch(/^\d0+$/u);
    }
  });

  it('solves problems where the remainder matters at level 5', () => {
    for (const seed of SEEDS) {
      const exercise = generate(5, seed);
      const [total, size] = (exercise.instruction.match(/\d+/gu) ?? []).map(Number);
      const quotient = Math.floor((total ?? 0) / (size ?? 1));
      const rest = (total ?? 0) % (size ?? 1);
      const expected = exercise.instruction.includes('pleines')
        ? quotient
        : exercise.instruction.includes('voitures')
          ? quotient + 1
          : rest;
      expect(Number(exercise.correctOptionId)).toBe(expected);
    }
  });
});
