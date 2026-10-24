import { describe, expect, it } from 'vitest';

import { picture } from '@/shared/visual/visual';

import { isMemorySolution, memorySolution } from './memory';
import type { MemoryExercise } from './types';

const card = (pair: string) => ({ pair, display: picture('cat'), label: pair });
const exercise: MemoryExercise = {
  kind: 'memory',
  instruction: '',
  cards: [card('cat'), card('dog'), card('dog'), card('cat')],
  columns: 2,
};

describe('memory', () => {
  it('finds the pairs in card order', () => {
    expect(memorySolution(exercise)).toEqual([
      [1, 2],
      [0, 3],
    ]);
    expect(isMemorySolution(exercise, memorySolution(exercise))).toBe(true);
  });

  it('refuses mismatched, missing or invented cards', () => {
    expect(
      isMemorySolution(exercise, [
        [0, 1],
        [2, 3],
      ]),
    ).toBe(false);
    expect(isMemorySolution(exercise, [[1, 2]])).toBe(false);
    expect(
      isMemorySolution(exercise, [
        [1, 2],
        [0, 9],
      ]),
    ).toBe(false);
  });
});
