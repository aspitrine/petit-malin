import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';

import { COUNT_RANGES, COUNTABLES, countingGenerator, nearbyNumbers } from './countingGame';

describe('nearbyNumbers', () => {
  it('returns numbers around the value', () => {
    expect(nearbyNumbers(5, 2).toSorted((a, b) => a - b)).toEqual([3, 4, 6, 7]);
  });

  it('never returns numbers below 1', () => {
    expect(nearbyNumbers(1, 3).toSorted((a, b) => a - b)).toEqual([2, 3, 4]);
  });
});

describe('countingGenerator', () => {
  it('shows as many objects as the correct answer', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = countingGenerator.generate(2, createSeededRandom(seed));
      expect(exercise.prompt).toHaveLength(1);
      expect(exercise.prompt[0]).toMatchObject({ kind: 'picture', count: Number(exercise.correctOptionId) });
    }
  });

  it.each(DIFFICULTIES)('stays in the range of level %i', (difficulty) => {
    const { min, max } = COUNT_RANGES[difficulty];
    for (let seed = 1; seed <= 30; seed++) {
      const count = Number(countingGenerator.generate(difficulty, createSeededRandom(seed)).correctOptionId);
      expect(count).toBeGreaterThanOrEqual(min);
      expect(count).toBeLessThanOrEqual(max);
    }
  });

  it('names the counted objects in the instruction', () => {
    const exercise = countingGenerator.generate(1, createSeededRandom(1));
    const shown = defined(exercise.prompt[0]);
    const thing = COUNTABLES.find((item) => shown.kind === 'picture' && item.picture === shown.picture);
    expect(exercise.instruction).toBe(`Combien y a-t-il de ${defined(thing).name} ?`);
  });
});
