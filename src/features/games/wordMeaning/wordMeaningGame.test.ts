import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { DEFAULT_SESSION_OPTIONS } from '@/features/session/application/GameSessionService';
import { createSeededRandom } from '@/shared/lib/random';

import { wordMeaningGenerator } from './wordMeaningGame';
import { WORD_RELATIONS } from './wordRelations';

const generate = (difficulty: Difficulty, seed: number) =>
  wordMeaningGenerator.generate(difficulty, createSeededRandom(seed));

describe('word relations', () => {
  it.each(DIFFICULTIES)('level %i has enough words for a session', (level) => {
    const words = WORD_RELATIONS[level].map((item) => item.word);
    expect(new Set(words).size).toBe(words.length);
    expect(words.length).toBeGreaterThanOrEqual(DEFAULT_SESSION_OPTIONS.roundsPerSession + 3);
  });

  it('never ask a word twice at the same level, and never offer the answer as a trap', () => {
    for (const level of DIFFICULTIES) {
      for (const item of WORD_RELATIONS[level]) {
        expect(item.traps).not.toContain(item.answer);
        expect(item.traps).not.toContain(item.word);
        expect(new Set(item.traps).size).toBe(item.traps.length);
      }
    }
  });
});

describe('wordMeaningGenerator', () => {
  it.each<readonly [Difficulty, RegExp]>([
    [1, /^Quel est le contraire de « (\S+) » \?$/u],
    [3, /^Quel mot veut presque dire la même chose que « (\S+) » \?$/u],
    [4, /^Quel mot est de la même famille que « (\S+) » \?$/u],
  ])('asks the relation of level %i about the shown word', (difficulty, question) => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = generate(difficulty, seed);
      const [, word] = question.exec(exercise.instruction) ?? [];
      expect(exercise.prompt).toEqual([{ kind: 'text', text: word }]);
      expect(exercise.subject).toBe(word);
    }
  });

  it('asks for contraries built with a prefix at level 5', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = generate(5, seed);
      expect(exercise.correctOptionId).toMatch(/^(in|im|il|dé|dés|mal|mé)/u);
      expect(exercise.options).toHaveLength(4);
    }
  });
});
