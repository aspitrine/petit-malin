import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { last } from '@/shared/lib/collections';
import { createSeededRandom } from '@/shared/lib/random';

import { beadsGenerator } from './beadsGame';

describe('beadsGenerator', () => {
  it.each(DIFFICULTIES)('ends the necklace with a question mark at level %i', (level) => {
    const exercise = beadsGenerator.generate(level, createSeededRandom(level));
    expect(last(exercise.prompt)).toEqual({ kind: 'text', text: '?' });
    expect(exercise.options.map((option) => option.id)).toContain(exercise.correctOptionId);
  });

  it('continues an AB necklace with the first bead', () => {
    const exercise = beadsGenerator.generate(1, createSeededRandom(4));
    const first = exercise.prompt[0];
    expect(first?.kind === 'shape' ? `${first.shape}-${first.tint}` : '').toBe(exercise.correctOptionId);
  });
});
