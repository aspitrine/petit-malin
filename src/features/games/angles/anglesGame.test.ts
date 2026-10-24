import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { anglesGenerator, kindOf } from './anglesGame';

const generate = (level: Difficulty, seed: number) => anglesGenerator.generate(level, createSeededRandom(seed));

const degreesOf = (exercise: ReturnType<typeof generate>): number => {
  const shown = exercise.prompt[0];
  return shown?.kind === 'angle' ? shown.degrees : Number.NaN;
};

describe('anglesGenerator', () => {
  it.each(DIFFICULTIES)('level %i offers different answers, the right one among them', (level) => {
    for (let seed = 1; seed <= 60; seed++) {
      const ids = generate(level, seed).options.map((option) => option.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toContain(generate(level, seed).correctOptionId);
    }
  });

  it('tells right angles from the others', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = generate(1, seed);
      expect(exercise.correctOptionId).toBe(degreesOf(exercise) === 90 ? 'angle droit' : 'pas un angle droit');
    }
  });

  it.each<Difficulty>([2, 5])('names acute, right and obtuse angles at level %i', (level) => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = generate(level, seed);
      expect(exercise.correctOptionId).toBe(`angle ${kindOf(degreesOf(exercise))}`);
    }
  });

  it('draws the angles as answers, without giving their size away', () => {
    const exercise = generate(3, 2);
    const sizes = exercise.options.map((option) => Number(option.id));
    expect(Number(exercise.correctOptionId)).toBe(Math.max(...sizes));
    expect(exercise.options.map((option) => option.accessibilityLabel)).toEqual(['Angle 1', 'Angle 2', 'Angle 3']);
    expect(generate(4, 2).correctOptionId).toBe('90');
  });
});
