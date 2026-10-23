import { describe, expect, it } from 'vitest';

import { shortestPath } from '@/features/exercises/domain/grid';
import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';
import { sequenceRandom } from '@/shared/test/sequenceRandom';

import { ROBOT_LEVELS, robotPathGenerator } from './robotPathGame';

describe('robotPathGenerator', () => {
  it.each(DIFFICULTIES)('respects the level %i configuration', (difficulty) => {
    const level = ROBOT_LEVELS[difficulty];
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = robotPathGenerator.generate(difficulty, createSeededRandom(seed));
      const path = defined(shortestPath(exercise, exercise.start, exercise.target));
      expect(exercise.cols).toBe(level.size);
      expect(exercise.rows).toBe(level.size);
      expect(exercise.obstacles).toHaveLength(level.obstacles);
      expect(path.length).toBeGreaterThanOrEqual(level.minDistance);
      expect(exercise.maxMoves).toBe(path.length + level.slack);
    }
  });

  it('throws when no solvable layout can be found', () => {
    // A constant random source always puts start and target on the same cell.
    expect(() => robotPathGenerator.generate(1, sequenceRandom([0]))).toThrow('Unable to generate');
  });
});
