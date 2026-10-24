import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { last } from '@/shared/lib/collections';
import { createSeededRandom } from '@/shared/lib/random';

import { DAY, myDayGenerator } from './myDayGame';

const indexOf = (id: string) => DAY.findIndex((step) => step.picture === id);

describe('myDayGenerator', () => {
  it.each(DIFFICULTIES)('asks for the moment right after the last one shown at level %i', (level) => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = myDayGenerator.generate(level, createSeededRandom(seed));
      const shown = exercise.prompt.flatMap((visual) => (visual.kind === 'picture' ? [visual.picture] : []));
      expect(indexOf(exercise.correctOptionId)).toBe(indexOf(last(shown)) + 1);
      expect(exercise.speech).toMatch(/^D'abord, .+\. Et ensuite \?$/);
    }
  });
});
