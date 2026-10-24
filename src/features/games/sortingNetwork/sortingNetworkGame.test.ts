import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { runNetwork, sortingNetworkGenerator } from './sortingNetworkGame';

describe('sortingNetworkGenerator', () => {
  it('sends the smaller number up at each comparator', () => {
    const comparators = [
      { top: 0, bottom: 1 },
      { top: 1, bottom: 2 },
      { top: 0, bottom: 1 },
    ];
    expect(runNetwork([9, 4, 1], comparators)).toEqual([1, 4, 9]);
    expect(runNetwork([9, 4, 1], comparators.slice(0, 1))).toEqual([4, 9, 1]);
    expect(runNetwork([1, 4], [{ top: 0, bottom: 1 }], true)).toEqual([4, 1]);
  });

  it.each(DIFFICULTIES)('asks for the output order at level %i', (level) => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = sortingNetworkGenerator.generate(level, createSeededRandom(seed));
      const prompt = exercise.prompt[0];
      if (prompt?.kind !== 'network') throw new Error('network expected');
      expect(exercise.correctOptionId).toBe(runNetwork(prompt.inputs, prompt.comparators).join(' · '));
    }
  });
});
