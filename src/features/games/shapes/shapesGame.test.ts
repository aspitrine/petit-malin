import { describe, expect, it } from 'vitest';

import type { Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';

import { SHAPES, shapesGenerator } from './shapesGame';

describe('shapesGenerator', () => {
  it('names the shape to touch', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = shapesGenerator.generate(2, createSeededRandom(seed));
      const target = defined(SHAPES.find((item) => item.shape === exercise.correctOptionId));
      expect(exercise.instruction).toBe(`Touche ${target.spoken} !`);
    }
  });

  it('only uses circle, square and triangle at level 1', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const ids = shapesGenerator.generate(1, createSeededRandom(seed)).options.map((option) => option.id);
      expect(ids.every((id) => ['circle', 'square', 'triangle'].includes(id))).toBe(true);
    }
  });

  it.each<readonly [Difficulty, number]>([
    [1, 2],
    [2, 3],
    [3, 4],
  ])('level %i shows %i shapes', (difficulty, count) => {
    expect(shapesGenerator.generate(difficulty, createSeededRandom(1)).options).toHaveLength(count);
  });

  it('draws every shape in the same colour so only the form differs', () => {
    const exercise = shapesGenerator.generate(3, createSeededRandom(2));
    for (const option of exercise.options) {
      expect(option.display).toEqual({ kind: 'shape', shape: option.id, tint: 'blue' });
      expect(option.accessibilityLabel).toBe(defined(SHAPES.find((item) => item.shape === option.id)).name);
    }
  });
});
