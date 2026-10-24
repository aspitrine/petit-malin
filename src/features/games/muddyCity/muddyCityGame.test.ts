import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { muddyCityGenerator, pathCosts, spanningCosts } from './muddyCityGame';

const triangle = [
  { from: 0, to: 1, weight: 1 },
  { from: 1, to: 2, weight: 2 },
  { from: 0, to: 2, weight: 5 },
];

describe('muddyCityGenerator', () => {
  it('lists the costs of every way through the city', () => {
    expect(pathCosts(triangle, 0, 2).sort((a, b) => a - b)).toEqual([3, 5]);
    expect(spanningCosts(3, triangle).sort((a, b) => a - b)).toEqual([3, 6, 7]);
  });

  it.each(DIFFICULTIES)('asks for the fewest paving stones at level %i', (level) => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = muddyCityGenerator.generate(level, createSeededRandom(seed));
      expect(exercise.options).toHaveLength(4);
      expect(exercise.prompt[0]?.kind).toBe('graph');
    }
  });
});
