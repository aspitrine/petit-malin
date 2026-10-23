import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { numberInWords } from '@/shared/lib/numberWords';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { bigNumbersGenerator, withZeros, zeroTraps } from './bigNumbersGame';

const generate = (difficulty: Difficulty, seed: number) =>
  bigNumbersGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const plain = (value: string) => Number(value.replace(/\s/g, ''));

describe('withZeros', () => {
  it('draws numbers of the asked length, often with zeros', () => {
    const numbers = SEEDS.map((seed) => withZeros(createSeededRandom(seed), 7));
    expect(numbers.every((value) => String(value).length === 7)).toBe(true);
    expect(numbers.some((value) => String(value).includes('0'))).toBe(true);
  });
});

describe('zeroTraps', () => {
  it('forgets a zero, adds one, and moves a digit to the next class', () => {
    expect(zeroTraps(40_305)).toEqual(expect.arrayContaining([4305, 400_305, 403_005, 41_305, 39_305, 41_305]));
  });
});

describe('bigNumbersGenerator', () => {
  it.each(DIFFICULTIES)('gives the number written in letters at level %i', (difficulty) => {
    const written = SEEDS.map((seed) => generate(difficulty, seed)).filter(
      (exercise) => exercise.caption !== undefined,
    );
    expect(written.length).toBeGreaterThan(0);
    for (const exercise of written) {
      expect(numberInWords(Number(exercise.correctOptionId))).toBe(exercise.caption);
    }
  });

  it.each<readonly [Difficulty, number]>([
    [1, 5],
    [3, 7],
    [5, 10],
  ])('writes numbers in letters at level %i with %i digits', (difficulty, digits) => {
    const lengths = SEEDS.map((seed) => generate(difficulty, seed))
      .filter((exercise) => exercise.caption !== undefined)
      .map((exercise) => exercise.correctOptionId.length);
    expect(lengths.length).toBeGreaterThan(0);
    expect(lengths.every((length) => length === digits)).toBe(true);
  });

  it('finds the digit of a class', () => {
    for (const seed of SEEDS) {
      const exercise = generate(3, seed);
      if (exercise.caption !== undefined) continue;
      const number = capture(exercise.instruction, /de (?<number>[\d\s]+) \?$/u)('number');
      const place = capture(exercise.instruction, /des (?<place>.+) de [\d\s]+ \?$/u)('place');
      const index = [
        'unités',
        'dizaines',
        'centaines',
        'unités de mille',
        'dizaines de mille',
        'centaines de mille',
        'unités de millions',
        'dizaines de millions',
        'centaines de millions',
      ].indexOf(place);
      const digits = String(plain(number));
      expect(exercise.correctOptionId).toBe(digits.charAt(digits.length - 1 - index));
    }
  });

  it('counts all the thousands, not only the thousands digits, at level 4', () => {
    for (const seed of SEEDS) {
      const exercise = generate(4, seed);
      if (exercise.caption !== undefined) continue;
      const number = plain(capture(exercise.instruction, /dans (?<number>[\d\s]+) \?$/u)('number'));
      expect(Number(exercise.correctOptionId)).toBe(Math.floor(number / 1000));
    }
  });

  it('rounds to the nearest million at level 5', () => {
    const rounded = SEEDS.map((seed) => generate(5, seed)).filter((exercise) => exercise.caption === undefined);
    expect(rounded.length).toBeGreaterThan(0);
    for (const exercise of rounded) {
      const number = plain(capture(exercise.instruction, /Arrondis (?<number>[\d\s]+) au/u)('number'));
      expect(Number(exercise.correctOptionId)).toBe(Math.round(number / 1_000_000) * 1_000_000);
    }
  });
});
