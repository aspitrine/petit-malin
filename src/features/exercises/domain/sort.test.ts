import { describe, expect, it } from 'vitest';

import { picture } from '@/shared/visual/visual';

import { isSortSolution, sortSolution } from './sort';
import type { SortExercise } from './types';

const item = (id: string, group: string) => ({ id, display: picture('apple'), label: id, group });

const exercise: SortExercise = {
  kind: 'sort',
  instruction: 'Mets 2 pommes dans le panier.',
  prompt: [],
  items: [item('a1', 'apple'), item('a2', 'apple'), item('a3', 'apple'), item('b1', 'banana')],
  bins: [{ id: 'basket', display: picture('basket'), label: 'panier', expects: ['apple', 'apple'] }],
  layout: 'boxes',
};

describe('sort', () => {
  it('accepts any two apples and ignores what stays on the stall', () => {
    expect(isSortSolution(exercise, sortSolution(exercise))).toBe(true);
    expect(
      isSortSolution(exercise, [
        { item: 'a3', bin: 'basket' },
        { item: 'a1', bin: 'basket' },
      ]),
    ).toBe(true);
  });

  it('refuses too many, the wrong fruit, unknown or repeated items', () => {
    const put = (...items: string[]) => items.map((id) => ({ item: id, bin: 'basket' }));
    expect(isSortSolution(exercise, put('a1', 'a2', 'a3'))).toBe(false);
    expect(isSortSolution(exercise, put('a1', 'b1'))).toBe(false);
    expect(isSortSolution(exercise, put('a1', 'zz'))).toBe(false);
    expect(isSortSolution(exercise, put('a1', 'a1'))).toBe(false);
  });

  it('cannot fill a bin when items are missing', () => {
    expect(sortSolution({ ...exercise, items: [item('a1', 'apple')] })).toHaveLength(1);
  });
});
