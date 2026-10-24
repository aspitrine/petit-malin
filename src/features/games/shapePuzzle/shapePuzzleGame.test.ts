import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { shapePuzzleGenerator } from './shapePuzzleGame';

describe('shapePuzzleGenerator', () => {
  it.each(DIFFICULTIES)('has one hole per piece at level %i', (level) => {
    const exercise = shapePuzzleGenerator.generate(level, createSeededRandom(level));
    expect(exercise.bins).toHaveLength(exercise.items.length);
    expect(exercise.items).toHaveLength(level + 1);
    for (const bin of exercise.bins) expect(bin.display).toMatchObject({ kind: 'shape', hole: true });
  });
});
