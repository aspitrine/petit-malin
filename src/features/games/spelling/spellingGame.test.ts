import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { createSpellingGenerator, scrambleLetters, spellingGenerator, spellingPools } from './spellingGame';

describe('spellingPools', () => {
  it('chooses words by length', () => {
    const ranges: Record<Difficulty, readonly [number, number]> = {
      1: [3, 4],
      2: [5, 5],
      3: [6, 6],
      4: [7, 8],
      5: [9, 99],
    };
    for (const level of DIFFICULTIES) {
      const [min, max] = ranges[level];
      expect(spellingPools()[level].every((w) => w.text.length >= min && w.text.length <= max)).toBe(true);
    }
  });
});

describe('scrambleLetters', () => {
  it('never returns the word already in order when another order exists', () => {
    for (let seed = 1; seed <= 50; seed++) {
      expect(scrambleLetters(createSeededRandom(seed), 'BUS').join('')).not.toBe('BUS');
    }
  });

  it('gives up gracefully when every order is identical', () => {
    expect(scrambleLetters(createSeededRandom(1), 'AAA')).toEqual(['A', 'A', 'A']);
  });
});

describe('spellingGenerator', () => {
  it('uses the upper-case word and its picture', () => {
    const exercise = spellingGenerator.generate(1, createSeededRandom(2));
    expect(exercise.word).toBe(exercise.word.toUpperCase());
    expect(exercise.instruction).toContain(exercise.word.toLowerCase());
    expect(exercise.picture).toBeTruthy();
  });

  it('adds no extra letter at levels 1 and 2', () => {
    const levels: readonly Difficulty[] = [1, 2];
    for (const difficulty of levels) {
      const exercise = spellingGenerator.generate(difficulty, createSeededRandom(3));
      expect(exercise.tiles).toHaveLength(exercise.word.length);
    }
  });

  const traps: readonly (readonly [Difficulty, number])[] = [
    [3, 1],
    [4, 2],
    [5, 3],
  ];
  it.each(traps)('adds distractor letters absent from the word at level %i: %i', (difficulty, count) => {
    const exercise = spellingGenerator.generate(difficulty, createSeededRandom(3));
    expect(exercise.tiles).toHaveLength(exercise.word.length + count);
    const extras = exercise.tiles.filter((letter) => !exercise.word.includes(letter));
    expect(extras).toHaveLength(count);
  });

  it('accepts a custom word list', () => {
    const generator = createSpellingGenerator([{ text: 'nez', picture: 'cat', syllables: ['nez'], initialSound: 'n' }]);
    expect(generator.generate(1, createSeededRandom(1)).word).toBe('NEZ');
  });
});
