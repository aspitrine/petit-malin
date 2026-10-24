import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { coordinateName } from '@/shared/visual/CoordinatesView';

import { battleshipGenerator } from './battleshipGame';

const generate = (level: Difficulty, seed: number) => battleshipGenerator.generate(level, createSeededRandom(seed));

const marksOf = (exercise: ReturnType<typeof generate>) => {
  const shown = exercise.prompt[0];
  return shown?.kind === 'coordinates' ? shown.marks : [];
};

describe('battleshipGenerator', () => {
  it.each(DIFFICULTIES)('level %i offers different answers, the right one among them', (level) => {
    for (let seed = 1; seed <= 80; seed++) {
      const exercise = generate(level, seed);
      const ids = exercise.options.map((option) => option.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toContain(exercise.correctOptionId);
    }
  });

  it('names the coloured cell, column first', () => {
    expect(coordinateName({ col: 1, row: 2 })).toBe('B3');
    const exercise = generate(1, 5);
    expect(exercise.correctOptionId).toBe(marksOf(exercise).map(coordinateName).join(''));
  });

  it('shows grids as answers to find a cell', () => {
    const exercise = generate(3, 2);
    expect(exercise.instruction).toContain(exercise.correctOptionId);
    expect(exercise.options.map((option) => option.accessibilityLabel)).toEqual(['Grille 1', 'Grille 2', 'Grille 3']);
  });

  it('lists the cells of the boat', () => {
    const exercise = generate(4, 7);
    expect(exercise.correctOptionId).toBe(marksOf(exercise).map(coordinateName).join(', '));
  });

  it('says whether a shot hits a boat', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = generate(5, seed);
      const target = /Tir en (\w+)/u.exec(exercise.instruction)?.[1] ?? '';
      const hit = marksOf(exercise).some((mark) => coordinateName(mark) === target);
      expect(exercise.correctOptionId).toBe(hit ? 'touché' : "à l'eau");
    }
  });
});
