import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { bigSortGenerator, FAMILIES } from './bigSortGame';

describe('bigSortGenerator', () => {
  it('never uses the picture of a box as an item', () => {
    for (const family of FAMILIES) expect(family.members).not.toContain(family.bin);
  });

  it.each(DIFFICULTIES)('fills every box with all the items at level %i', (level) => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = bigSortGenerator.generate(level, createSeededRandom(seed));
      const expected = exercise.bins.flatMap((bin) => bin.expects);
      expect(expected).toHaveLength(exercise.items.length);
      expect(exercise.items.map((item) => item.group).sort()).toEqual([...expected].sort());
    }
  });
});
