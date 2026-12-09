import { describe, expect, it } from 'vitest';

import { isEventsSolution, runEvents } from '@/features/exercises/domain/events';
import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { eventsGenerator } from './eventsGame';

describe('eventsGenerator', () => {
  it.each(DIFFICULTIES)('builds solvable programming missions at difficulty %i', (difficulty) => {
    for (let seed = 0; seed < 60; seed++) {
      const exercise = eventsGenerator.generate(difficulty, createSeededRandom(seed));
      expect(exercise.kind).toBe('events');
      expect(isEventsSolution(exercise, exercise.solution)).toBe(true);
      expect(isEventsSolution(exercise, [])).toBe(false);
      expect(exercise.goals.map((goal) => goal.touch).sort()).toEqual([...exercise.actors].sort());
      expect(exercise.goals.some((goal) => goal.effects.length === 0)).toBe(true);
      expect(exercise.solution).toHaveLength(exercise.maxRules);
      expect(exercise.subject).toBeTruthy();
      expect(exercise.solution.every((rule) => exercise.actors.includes(rule.effect.actor))).toBe(true);
    }
  });

  it('distinguishes touching an actor from reacting to that actor’s action in advanced chains', () => {
    for (const difficulty of [4, 5]) {
      const exercise = eventsGenerator.generate(difficulty === 4 ? 4 : 5, createSeededRandom(1));
      const start = exercise.goals.find((goal) => goal.effects.length > 0);
      if (!start) throw new Error('Missing chain');
      expect(start.effects).toHaveLength(difficulty === 4 ? 2 : 3);
      expect(exercise.solution.filter((rule) => rule.trigger.action !== null)).toHaveLength(start.effects.length - 1);
      for (const goal of exercise.goals) expect(runEvents(exercise.solution, goal.touch).effects).toEqual(goal.effects);
    }
  });
});
