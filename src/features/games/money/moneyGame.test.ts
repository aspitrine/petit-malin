import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { countingTraps, formatAmount, moneyGenerator, PURSES, spokenAmount } from './moneyGame';

const generate = (difficulty: Difficulty, seed: number) =>
  moneyGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);

describe('amounts', () => {
  it.each<readonly [number, string, string]>([
    [700, '7 €', '7 euros'],
    [100, '1 €', '1 euro'],
    [80, '80 c', '80 centimes'],
    [350, '3 € 50', '3 euros 50'],
    [1205, '12 € 05', '12 euros 5'],
  ])('%i cents are written "%s" and said "%s"', (cents, written, spoken) => {
    expect(formatAmount(cents)).toBe(written);
    expect(spokenAmount(cents)).toBe(spoken);
  });

  it('offers counting mistakes as traps', () => {
    expect(countingTraps([200, 50, 10])).toEqual([250, 270, 300, 200, 360, 160, 460, 760]);
  });
});

describe('moneyGenerator', () => {
  it.each<readonly [Exclude<Difficulty, 5>]>([[1], [2], [3], [4]])('counts the coins of level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      const [visual] = exercise.prompt;
      const values = visual?.kind === 'money' ? visual.values : [];
      expect(values.length).toBeGreaterThanOrEqual(PURSES[difficulty].pieces.min);
      expect(values.every((value) => PURSES[difficulty].values.includes(value))).toBe(true);
      expect(exercise.correctOptionId).toBe(String(values.reduce((sum, value) => sum + value, 0)));
    }
  });

  it('gives change back at level 5', () => {
    for (const seed of SEEDS) {
      const exercise = generate(5, seed);
      const [visual] = exercise.prompt;
      const note = visual?.kind === 'money' ? (visual.values[0] ?? 0) : 0;
      const price = capture(exercise.caption ?? '', /^Prix : (?<price>.+)$/u)('price');
      const paid = Number(exercise.correctOptionId);
      expect(formatAmount(note - paid)).toBe(price);
      expect(paid).toBeGreaterThan(0);
    }
  });

  it.each(DIFFICULTIES)('offers four different amounts at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const ids = generate(difficulty, seed).options.map((option) => option.id);
      expect(new Set(ids).size).toBe(4);
    }
  });
});
