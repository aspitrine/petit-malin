import { describe, expect, it } from 'vitest';

import { partitionByLevel } from './levelPools';
import { DIFFICULTIES } from './types';

describe('partitionByLevel', () => {
  it('gives every item to one level only, balancing the pools', () => {
    const items = Array.from({ length: 23 }, (_, index) => index);
    const pools = partitionByLevel(items, () => true);
    const sizes = DIFFICULTIES.map((level) => pools[level].length);
    expect(sizes.reduce((sum, size) => sum + size, 0)).toBe(23);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
    expect(new Set(DIFFICULTIES.flatMap((level) => pools[level])).size).toBe(23);
  });

  it('respects eligibility and serves scarce items first', () => {
    // 'only-5' fits level 5 alone: it must land there even though 'any' items come first in the list.
    const items = ['any-1', 'any-2', 'only-5', 'none'];
    const pools = partitionByLevel(items, (item, level) =>
      item === 'none' ? false : item === 'only-5' ? level === 5 : level >= 4,
    );
    // On a tie, the lowest level wins.
    expect(pools[5]).toEqual(['only-5']);
    expect(pools[4]).toEqual(['any-1', 'any-2']);
    expect([pools[1], pools[2], pools[3]]).toEqual([[], [], []]);
  });
});
