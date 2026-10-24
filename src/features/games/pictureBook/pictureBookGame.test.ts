import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { OPTION_COUNT, pictureBookGenerator, WORD_POOLS } from './pictureBookGame';

describe('pictureBookGenerator', () => {
  it.each(DIFFICULTIES)('asks for a word of the level %i among the right number of pictures', (level) => {
    const exercise = pictureBookGenerator.generate(level, createSeededRandom(level));
    expect(exercise.options).toHaveLength(OPTION_COUNT[level]);
    expect(WORD_POOLS[level].map((word) => word.picture)).toContain(exercise.correctOptionId);
    expect(exercise.instruction).toMatch(/^Montre (le |la |l'|les )/);
  });

  it('gives each level enough words for a session', () => {
    for (const level of DIFFICULTIES) expect(WORD_POOLS[level].length).toBeGreaterThanOrEqual(6);
  });
});
