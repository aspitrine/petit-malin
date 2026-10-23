import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { decimalsGenerator, trickyDecimals } from './decimalsGame';

const generate = (difficulty: Difficulty, seed: number) =>
  decimalsGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const decimal = (written: string) => Number(written.replace(/\s/g, '').replace(',', '.'));

function choiceAt(difficulty: Difficulty, seed: number) {
  const exercise = generate(difficulty, seed);
  if (exercise.kind !== 'choice') throw new Error('expected a choice');
  return exercise;
}

describe('trickyDecimals', () => {
  it('gives four different numbers where the longest is never the greatest', () => {
    for (const seed of SEEDS) {
      const numbers = trickyDecimals(createSeededRandom(seed));
      expect(new Set(numbers).size).toBe(4);
      const greatest = Math.max(...numbers);
      expect(String(greatest).length).toBeLessThan(Math.max(...numbers.map((value) => String(value).length)));
    }
  });
});

describe('decimalsGenerator', () => {
  it.each(DIFFICULTIES)('makes a choice, except the ordering at level 4 (level %i)', (difficulty) => {
    expect(generate(difficulty, 1).kind).toBe(difficulty === 4 ? 'order' : 'choice');
  });

  it('writes a decimal fraction with a comma', () => {
    for (const seed of SEEDS) {
      const exercise = choiceAt(1, seed);
      const numerator = Number(capture(exercise.instruction, /écrit-on (?<n>\d+)\//u)('n'));
      const denominator = Number(capture(exercise.instruction, /\/(?<d>\d+) avec/u)('d'));
      expect(decimal(exercise.correctOptionId)).toBeCloseTo(numerator / denominator, 6);
    }
  });

  it('finds the digit of tenths, hundredths or thousandths', () => {
    const places = ['dixièmes', 'centièmes', 'millièmes'];
    for (const seed of SEEDS) {
      const exercise = choiceAt(2, seed);
      if (!exercise.instruction.startsWith('Quel est le chiffre')) continue;
      const place = capture(exercise.instruction, /des (?<place>\S+) de/u)('place');
      const written = capture(exercise.instruction, /de (?<value>\d,\d+) \?/u)('value');
      expect(exercise.correctOptionId).toBe(written.split(',')[1]?.charAt(places.indexOf(place)));
    }
  });

  it('picks the greatest or the smallest number', () => {
    for (const seed of SEEDS) {
      const exercise = choiceAt(3, seed);
      const values = exercise.options.map((option) => decimal(option.id));
      const expected = exercise.instruction.includes('petit') ? Math.min(...values) : Math.max(...values);
      expect(decimal(exercise.correctOptionId)).toBe(expected);
    }
  });

  it('orders four decimals at level 4', () => {
    for (const seed of SEEDS) {
      const exercise = generate(4, seed);
      if (exercise.kind !== 'order') throw new Error('expected an order');
      const values = exercise.solution.map(decimal);
      expect(values).toEqual([...values].sort((a, b) => a - b));
    }
  });

  it('adds decimals and completes to 1 at level 5', () => {
    for (const seed of SEEDS) {
      const exercise = choiceAt(5, seed);
      const terms = exercise.instruction.match(/\d+,\d+/gu) ?? [];
      const sum = terms.reduce((total, term) => total + decimal(term), 0);
      const expected = exercise.instruction.includes('pour faire 1') ? 1 - sum : sum;
      expect(decimal(exercise.correctOptionId)).toBeCloseTo(expected, 6);
    }
  });
});
