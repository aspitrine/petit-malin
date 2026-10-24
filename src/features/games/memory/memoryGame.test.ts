import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { memoryGenerator, PAIRS } from './memoryGame';

describe('memoryGenerator', () => {
  it.each(DIFFICULTIES)('deals every picture twice at level %i', (level) => {
    const exercise = memoryGenerator.generate(level, createSeededRandom(level));
    expect(exercise.cards).toHaveLength(PAIRS[level] * 2);
    expect(new Set(exercise.cards.map((card) => card.pair)).size).toBe(PAIRS[level]);
  });
});
