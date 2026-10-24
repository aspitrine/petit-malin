import { describe, expect, it } from 'vitest';

import { sortSolution } from '@/features/exercises/domain/sort';
import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';

import { marketBasketGenerator } from './marketBasketGame';

describe('marketBasketGenerator', () => {
  it.each(DIFFICULTIES)('leaves more fruits on the stall than the list asks at level %i', (level) => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = marketBasketGenerator.generate(level, createSeededRandom(seed));
      const basket = defined(exercise.bins[0]);
      expect(exercise.items.length).toBeGreaterThan(basket.expects.length);
      expect(sortSolution(exercise)).toHaveLength(basket.expects.length);
    }
  });

  it('writes the number on the list from level 4', () => {
    expect(marketBasketGenerator.generate(4, createSeededRandom(1)).prompt[0]?.kind).toBe('text');
    expect(marketBasketGenerator.generate(1, createSeededRandom(1)).prompt[0]?.kind).toBe('picture');
  });

  it('asks for two kinds of fruit at the last level', () => {
    expect(marketBasketGenerator.generate(5, createSeededRandom(2)).instruction).toContain(' et ');
  });
});
