import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { wordChoicePools } from '@/features/exercises/domain/wordChoice';
import { DEFAULT_SESSION_OPTIONS } from '@/features/session/application/GameSessionService';
import { createSeededRandom } from '@/shared/lib/random';

import { PLURAL_WORDS } from './pluralWords';
import { trickyPluralsGenerator } from './trickyPluralsGame';

const MIN_WORDS_PER_LEVEL = DEFAULT_SESSION_OPTIONS.roundsPerSession + 3;

describe('plural words', () => {
  it('offer their plural and at least one trap', () => {
    for (const word of PLURAL_WORDS) {
      expect(word.choices).toContain(word.answer);
      expect(new Set(word.choices).size).toBeGreaterThanOrEqual(2);
      expect(word.caption).toMatch(/^une? .+, des ___$/);
    }
  });

  it('follow the rules of each family', () => {
    const plural = (singular: string) => PLURAL_WORDS.find((word) => word.spoken === `${singular}.`)?.answer;
    expect(plural('un cheval')).toBe('chevaux');
    expect(plural('un bal')).toBe('bals');
    expect(plural('un travail')).toBe('travaux');
    expect(plural('un détail')).toBe('détails');
    expect(plural('un bijou')).toBe('bijoux');
    expect(plural('un trou')).toBe('trous');
    expect(plural('un pneu')).toBe('pneus');
    expect(plural('un jeu')).toBe('jeux');
  });

  it.each<Difficulty>([1, 2, 3, 4])('level %i mixes the rule and its exceptions', (level) => {
    const answers = PLURAL_WORDS.filter((word) => word.level === level).map((word) => word.answer);
    const plainS = answers.filter((answer) => answer.endsWith('s') && !answer.endsWith('aux')).length;
    expect(plainS).toBeGreaterThanOrEqual(answers.length / 3);
    expect(plainS).toBeLessThanOrEqual((answers.length * 2) / 3);
  });

  it('are all different', () => {
    const singulars = PLURAL_WORDS.map((word) => word.caption);
    expect(new Set(singulars).size).toBe(singulars.length);
  });

  it.each(DIFFICULTIES)('level %i has enough words for a session', (level) => {
    expect(wordChoicePools(PLURAL_WORDS)[level].length).toBeGreaterThanOrEqual(MIN_WORDS_PER_LEVEL);
  });
});

describe('trickyPluralsGenerator', () => {
  it('shows the singular and reads only the singular', () => {
    const exercise = trickyPluralsGenerator.generate(1, createSeededRandom(5));
    expect(exercise.caption).toMatch(/^un .+, des ___$/);
    expect(exercise.correctOptionId).toMatch(/(aux|als)$/);
    expect(exercise.speech).not.toContain(exercise.correctOptionId);
  });
});
