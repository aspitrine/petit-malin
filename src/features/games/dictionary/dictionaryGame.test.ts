import { describe, expect, it } from 'vitest';

import type { Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { alphabetical, DICTIONARY_WORDS, dictionaryGenerator, sortKey } from './dictionaryGame';

const generate = (difficulty: Difficulty, seed: number) =>
  dictionaryGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const firstLetters = (words: readonly string[]) => words.map((word) => sortKey(word).charAt(0));

describe('dictionary order', () => {
  it('ignores accents and case', () => {
    expect(sortKey('Éléphant')).toBe('elephant');
    expect(alphabetical(['fusée', 'école', 'cœur', 'Banane'])).toEqual(['Banane', 'cœur', 'école', 'fusée']);
  });

  it('knows enough different words', () => {
    expect(new Set(DICTIONARY_WORDS.map(sortKey)).size).toBe(DICTIONARY_WORDS.length);
    expect(DICTIONARY_WORDS.length).toBeGreaterThan(80);
  });
});

describe('dictionaryGenerator', () => {
  it('orders four letters at level 1', () => {
    for (const seed of SEEDS) {
      const { solution } = generate(1, seed);
      expect(solution).toHaveLength(4);
      expect(solution.every((letter) => /^[A-Z]$/.test(letter))).toBe(true);
    }
  });

  it.each<readonly [Difficulty, number, number]>([
    [2, 3, 3],
    [3, 4, 4],
    [4, 4, 3],
    [5, 4, 1],
  ])('level %i orders %i words with %i different first letters', (difficulty, count, letters) => {
    for (const seed of SEEDS) {
      const { solution, tiles } = generate(difficulty, seed);
      expect(solution).toHaveLength(count);
      expect(new Set(firstLetters(solution)).size).toBe(letters);
      expect(alphabetical(tiles)).toEqual(solution);
    }
  });
});
