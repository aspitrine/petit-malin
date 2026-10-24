import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { PLACE_WORDS, whereIsCatGenerator } from './whereIsCatGame';

describe('whereIsCatGenerator', () => {
  it.each(DIFFICULTIES)('names the place of the right scene at level %i', (level) => {
    const exercise = whereIsCatGenerator.generate(level, createSeededRandom(level));
    const words = Object.entries(PLACE_WORDS).find(([place]) => place === exercise.correctOptionId)?.[1] ?? '';
    expect(exercise.instruction).toContain(words);
    for (const option of exercise.options) expect(option.display).toMatchObject({ kind: 'scene', place: option.id });
  });
});
