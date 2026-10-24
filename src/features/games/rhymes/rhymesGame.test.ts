import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { NAMED } from '../nurseryWords';
import { RHYMES, rhymesGenerator } from './rhymesGame';

const soundOf = (id: string) => RHYMES.find((group) => group.pictures.some((picture) => picture === id))?.sound;

describe('rhymesGenerator', () => {
  it('names every picture of the rhymes', () => {
    const names = new Set(NAMED.map((item) => item.picture));
    expect(RHYMES.flatMap((group) => group.pictures).filter((id) => !names.has(id))).toEqual([]);
  });

  it.each(DIFFICULTIES)('offers a single rhyme at level %i', (level) => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = rhymesGenerator.generate(level, createSeededRandom(seed));
      const model = exercise.subject ?? '';
      const rhyming = exercise.options.filter((option) => soundOf(option.id) === soundOf(model));
      expect(rhyming.map((option) => option.id)).toEqual([exercise.correctOptionId]);
      expect(exercise.correctOptionId).not.toBe(model);
    }
  });
});
