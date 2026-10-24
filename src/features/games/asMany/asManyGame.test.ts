import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { asManyGenerator } from './asManyGame';

const countOf = (visual: { kind: string; count?: number }) => visual.count ?? 1;

describe('asManyGenerator', () => {
  it.each(DIFFICULTIES)('has a single box with as many objects at level %i', (level) => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = asManyGenerator.generate(level, createSeededRandom(seed));
      const model = exercise.prompt[0];
      const wanted = model?.kind === 'picture' ? countOf(model) : -1;
      const same = exercise.options.filter(
        (option) => option.display.kind === 'picture' && countOf(option.display) === wanted,
      );
      expect(same.map((option) => option.id)).toEqual([exercise.correctOptionId]);
    }
  });
});
