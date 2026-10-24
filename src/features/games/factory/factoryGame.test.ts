import { describe, expect, it } from 'vitest';

import { evaluateAnswer } from '@/features/exercises/domain/evaluate';
import { factoryExamples, matchesRule } from '@/features/exercises/domain/logic/factory';
import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { logicAnswer } from '@/test/logicGames';

import { factoryGenerator } from './factoryGame';

describe('factoryGenerator', () => {
  it.each(DIFFICULTIES)('generates varied, solvable factory challenges at level %i', (level) => {
    const subjects = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const exercise = factoryGenerator.generate(level, createSeededRandom(seed));
      expect(exercise.kind).toBe('factory');
      expect(exercise.options).toHaveLength(3);
      for (const [station, target] of exercise.rules.entries()) {
        const examples = factoryExamples(exercise, station);
        expect(examples.length).toBeLessThanOrEqual(6);
        for (const option of exercise.options.filter((rule) => rule !== target)) {
          expect(examples.some((parcel) => matchesRule(parcel, option) !== matchesRule(parcel, target))).toBe(true);
        }
      }
      expect(exercise.subject).toBeTruthy();
      expect(evaluateAnswer(exercise, logicAnswer(exercise))).toBe(true);
      expect(evaluateAnswer(exercise, { kind: 'choice', optionId: 'wrong-kind' })).toBe(false);
      subjects.add(exercise.subject ?? '');
    }
    expect(subjects.size).toBeGreaterThanOrEqual(5);
  });
});
