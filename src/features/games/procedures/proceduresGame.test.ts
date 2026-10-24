import { describe, expect, it } from 'vitest';

import { isCodeSolution } from '@/features/exercises/domain/code/program';
import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { proceduresGenerator } from './proceduresGame';

describe('proceduresGenerator', () => {
  it.each(DIFFICULTIES)('generates varied, solvable boards at level %i', (level) => {
    const subjects = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const exercise = proceduresGenerator.generate(level, createSeededRandom(seed));
      expect(isCodeSolution(exercise, exercise.solution)).toBe(true);
      expect(exercise.solution.main).toHaveLength(exercise.maxMain);
      subjects.add(exercise.subject ?? '');
    }
    expect(subjects.size).toBeGreaterThanOrEqual(20);
  });
});
