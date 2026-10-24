import { describe, expect, it } from 'vitest';

import { evaluateAnswer } from '@/features/exercises/domain/evaluate';
import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { logicAnswer } from '@/test/logicGames';

import { debugRobotGenerator } from './debugRobotGame';

describe('debugRobotGenerator', () => {
  it.each(DIFFICULTIES)('generates varied, solvable debug challenges at level %i', (level) => {
    const subjects = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const exercise = debugRobotGenerator.generate(level, createSeededRandom(seed));
      expect(exercise.kind).toBe('debug');
      expect(exercise.subject).toBeTruthy();
      expect(evaluateAnswer(exercise, logicAnswer(exercise))).toBe(true);
      expect(evaluateAnswer(exercise, { kind: 'choice', optionId: 'wrong-kind' })).toBe(false);
      subjects.add(exercise.subject ?? '');
    }
    expect(subjects.size).toBeGreaterThanOrEqual(5);
  });
});
