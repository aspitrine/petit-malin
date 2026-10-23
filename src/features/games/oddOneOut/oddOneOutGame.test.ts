import { describe, expect, it } from 'vitest';

import type { Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';

import { FAMILIES, oddOneOutGenerator } from './oddOneOutGame';

const familyOf = (id: string) => FAMILIES.find((family) => family.items.some((item) => item.picture === id));

describe('oddOneOutGenerator', () => {
  it('families do not share items', () => {
    const all = FAMILIES.flatMap((family) => family.items.map((item) => item.picture));
    expect(new Set(all).size).toBe(all.length);
  });

  it('puts exactly one intruder among items of the same family', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = oddOneOutGenerator.generate(2, createSeededRandom(seed));
      const others = exercise.options.filter((option) => option.id !== exercise.correctOptionId);
      const family = familyOf(defined(others[0]).id);
      expect(others.every((option) => familyOf(option.id) === family)).toBe(true);
      expect(familyOf(exercise.correctOptionId)).not.toBe(family);
    }
  });

  const cases: readonly (readonly [Difficulty, number])[] = [
    [1, 3],
    [2, 4],
    [3, 5],
    [4, 6],
    [5, 7],
  ];
  it.each(cases)('shows %i → %i items', (difficulty, count) => {
    expect(oddOneOutGenerator.generate(difficulty, createSeededRandom(2)).options).toHaveLength(count);
  });
});
