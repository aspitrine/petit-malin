import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { sentenceDictationGenerator } from './sentenceDictationGame';

const generate = (difficulty: Difficulty, seed: number) =>
  sentenceDictationGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const trapsOf = (difficulty: Difficulty, seed: number) => {
  const exercise = generate(difficulty, seed);
  return exercise.tiles.filter((tile) => !exercise.solution.includes(tile));
};

describe('sentenceDictationGenerator', () => {
  it.each(DIFFICULTIES)('reads the sentence aloud without writing it at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      expect(exercise.speech).toBe(`${exercise.instruction} ${exercise.subject ?? ''}`);
      expect(exercise.instruction).not.toContain(exercise.subject ?? '');
      expect(exercise.prompt).toEqual([]);
      expect(exercise.solution.at(-1)).toBe('.');
    }
  });

  it('has no trap at level 1', () => {
    for (const seed of SEEDS) {
      expect(trapsOf(1, seed)).toEqual([]);
    }
  });

  it('adds a wrongly agreed verb at level 2', () => {
    for (const seed of SEEDS) {
      expect(trapsOf(2, seed)).toHaveLength(1);
    }
  });

  it('adds both traps at level 4', () => {
    const counts = SEEDS.map((seed) => trapsOf(4, seed).length);
    expect(Math.max(...counts)).toBe(2);
    expect(Math.min(...counts)).toBeGreaterThanOrEqual(1);
  });
});
