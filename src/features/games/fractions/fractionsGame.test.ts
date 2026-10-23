import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { FRACTION_LEVELS, fractionName, fractionsGenerator } from './fractionsGame';

const generate = (difficulty: Difficulty, seed: number) =>
  fractionsGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const valueOf = (written: string) => {
  const group = capture(written, /^(?<n>\d+)\/(?<d>\d+)$/);
  return Number(group('n')) / Number(group('d'));
};

describe('fractionName', () => {
  it.each<readonly [number, number, string]>([
    [1, 2, 'un demi'],
    [1, 3, 'un tiers'],
    [2, 3, '2 tiers'],
    [3, 4, '3 quarts'],
    [5, 8, '5 huitièmes'],
  ])('%i/%i is read "%s"', (numerator, denominator, name) => {
    expect(fractionName({ numerator, denominator })).toBe(name);
  });
});

describe('fractionsGenerator', () => {
  it.each<readonly [Difficulty, RegExp]>([
    [1, /^1\/[234]$/],
    [2, /^[2-7]\/[3-8]$/],
  ])('reads the coloured part of a drawing at level %i', (difficulty, answer) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      expect(exercise.correctOptionId).toMatch(answer);
      const [visual] = exercise.prompt;
      const shown = visual?.kind === 'fraction' ? `${visual.shaded}/${visual.parts}` : '';
      expect(shown).toBe(exercise.correctOptionId);
    }
  });

  it('answers with drawings at level 3', () => {
    for (const seed of SEEDS) {
      const exercise = generate(3, seed);
      expect(exercise.prompt).toEqual([{ kind: 'text', text: exercise.correctOptionId }]);
      const correct = exercise.options.find((option) => option.id === exercise.correctOptionId);
      expect(correct?.display.kind).toBe('fraction');
    }
  });

  it('takes a fraction of a quantity at level 4', () => {
    for (const seed of SEEDS) {
      const exercise = generate(4, seed);
      const group = capture(exercise.instruction, /^Combien font (?<part>la moitié|le \S+) de (?<total>\d+) /u);
      const parts: Record<string, number> = { 'la moitié': 2, 'le tiers': 3, 'le quart': 4, 'le cinquième': 5 };
      expect(Number(exercise.correctOptionId)).toBe(Number(group('total')) / (parts[group('part')] ?? Number.NaN));
    }
  });

  it('compares two fractions at level 5', () => {
    for (const seed of SEEDS) {
      const exercise = generate(5, seed);
      const [first, second] = exercise.options.map((option) => valueOf(option.id));
      expect(valueOf(exercise.correctOptionId)).toBe(Math.max(first ?? 0, second ?? 0));
    }
  });

  it.each(DIFFICULTIES)('offers the configured number of options at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      expect(generate(difficulty, seed).options).toHaveLength(FRACTION_LEVELS[difficulty].options);
    }
  });
});
