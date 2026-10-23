import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { FULL_STOP, sentenceOrderGenerator } from './sentenceOrderGame';

const generate = (difficulty: Difficulty, seed: number) =>
  sentenceOrderGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);

describe('sentenceOrderGenerator', () => {
  it.each(DIFFICULTIES)('starts with a capital letter and ends with a full stop at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const { solution, subject } = generate(difficulty, seed);
      expect(solution[0]).toMatch(/^[A-ZÉ]/u);
      expect(solution.at(-1)?.endsWith(FULL_STOP)).toBe(true);
      expect(solution.join(' ').replace(' .', '.')).toBe(subject);
    }
  });

  it('keeps the full stop on the last word at levels 1 and 2', () => {
    for (const seed of SEEDS) {
      expect(generate(1, seed).solution).toHaveLength(5);
      expect(generate(2, seed).solution).toHaveLength(6);
    }
  });

  it('makes the full stop a piece of its own from level 3', () => {
    for (const seed of SEEDS) {
      expect(generate(3, seed).solution.at(-1)).toBe(FULL_STOP);
    }
  });

  it('adds a wrongly agreed verb as a trap at level 5 only', () => {
    for (const seed of SEEDS) {
      expect(generate(4, seed).tiles).toHaveLength(generate(4, seed).solution.length);
      const exercise = generate(5, seed);
      expect(exercise.tiles).toHaveLength(exercise.solution.length + 1);
      expect(exercise.tiles.find((tile) => !exercise.solution.includes(tile))).toBeDefined();
    }
  });
});
