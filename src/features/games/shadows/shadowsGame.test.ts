import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { FAMILIES, shadowsGenerator } from './shadowsGame';

const familyOf = (id: string) => FAMILIES.findIndex((family) => family.some((picture) => picture === id));

describe('shadowsGenerator', () => {
  it.each(DIFFICULTIES)('shows the shadow of the right answer at level %i', (level) => {
    const exercise = shadowsGenerator.generate(level, createSeededRandom(level));
    expect(exercise.prompt).toEqual([{ kind: 'picture', picture: exercise.correctOptionId, silhouette: true }]);
  });

  it('mixes families for the youngest and look-alikes later', () => {
    const easy = shadowsGenerator.generate(2, createSeededRandom(5));
    const hard = shadowsGenerator.generate(4, createSeededRandom(5));
    const sameFamily = (exercise: typeof easy) =>
      exercise.options.filter((option) => familyOf(option.id) === familyOf(exercise.correctOptionId)).length;
    expect(sameFamily(easy)).toBe(1);
    expect(sameFamily(hard)).toBe(hard.options.length);
  });
});
