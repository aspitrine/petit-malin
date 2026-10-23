import { describe, expect, it } from 'vitest';

import type { Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { proportionalityGenerator } from './proportionalityGame';

const generate = (difficulty: Difficulty, seed: number) =>
  proportionalityGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const valueOf = (option: string) =>
  Number(
    capture(
      option,
      /^(?<value>[\d\s,]+)/u,
    )('value')
      .replace(/\s/gu, '')
      .replace(',', '.'),
  );
const numbersIn = (sentence: string) => (sentence.replace(/(?<=\d)\s(?=\d{3})/gu, '').match(/\d+/gu) ?? []).map(Number);

describe('proportionalityGenerator', () => {
  it.each<readonly [Difficulty]>([[1], [2], [3]])(
    'keeps the ratio between the two situations at level %i',
    (difficulty) => {
      for (const seed of SEEDS) {
        const exercise = generate(difficulty, seed);
        const numbers = numbersIn(exercise.instruction);
        // Level 2 says "3 cahiers coûtent 6 €… 5 cahiers": count, price, asked.
        const [count = 0, quantity = 0, asked = 0] = difficulty === 2 ? numbers : numbers.slice(0, 3);
        expect(valueOf(exercise.correctOptionId)).toBeCloseTo((quantity / count) * asked, 6);
      }
    },
  );

  it('completes a table at level 4', () => {
    for (const seed of SEEDS) {
      const exercise = generate(4, seed);
      const [small = 0, price = 0, big = 0] = numbersIn(exercise.caption ?? '');
      expect(valueOf(exercise.correctOptionId)).toBe((price / small) * big);
    }
  });

  it('takes 50 %, 25 % or 10 % of a price at level 5', () => {
    for (const seed of SEEDS) {
      const exercise = generate(5, seed);
      const [price = 0, rate = 0] = numbersIn(exercise.instruction);
      expect([50, 25, 10]).toContain(rate);
      expect(valueOf(exercise.correctOptionId)).toBe((price * rate) / 100);
    }
  });

  it('offers the additive mistake as a trap', () => {
    const exercise = generate(3, 4);
    const [people = 0, grams = 0, asked = 0] = numbersIn(exercise.instruction);
    expect(exercise.options.map((option) => option.id)).toContain(`${grams + asked - people} g`);
  });
});
