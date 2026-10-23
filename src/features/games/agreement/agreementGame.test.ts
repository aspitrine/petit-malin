import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { ADJECTIVES, adjectiveForms, NOUNS } from '@/features/grammar/domain/lexicon';
import { createSeededRandom } from '@/shared/lib/random';
import { capture, defined } from '@/shared/test/assert';

import { AGREEMENT_LEVELS, agreementGenerator, TRICKY_PLURALS } from './agreementGame';

const generate = (difficulty: Difficulty, seed: number) =>
  agreementGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const optionIds = (difficulty: Difficulty, seed: number) => generate(difficulty, seed).options.map((o) => o.id);

describe('agreementGenerator', () => {
  it('agrees the noun with its determiner at level 1', () => {
    for (const seed of SEEDS) {
      const exercise = generate(1, seed);
      const determiner = capture(defined(exercise.caption, 'caption'), /^Je vois (?<det>\S+) ___\.$/u)('det');
      const noun = NOUNS.find((word) => [word.singular, word.plural].includes(exercise.correctOptionId));
      expect(noun).toBeDefined();
      const plural = !['un', 'une', 'le', 'la'].includes(determiner);
      expect(exercise.correctOptionId).toBe(plural ? noun?.plural : noun?.singular);
    }
  });

  it('asks for plurals in "-x" and their exceptions at level 2', () => {
    for (const seed of SEEDS) {
      const exercise = generate(2, seed);
      const word = defined(TRICKY_PLURALS.find((tricky) => tricky.plural === exercise.correctOptionId));
      expect(new Set(optionIds(2, seed))).toEqual(new Set([word.plural, word.singular, word.wrong]));
    }
  });

  it('contrasts masculine and feminine at level 3', () => {
    for (const seed of SEEDS) {
      const ids = optionIds(3, seed);
      const adjective = ADJECTIVES.find((word) => ids.includes(word.masculine) && ids.includes(word.feminine));
      expect(adjective).toBeDefined();
    }
  });

  it('agrees the adjective in gender and number at level 4', () => {
    for (const seed of SEEDS) {
      const exercise = generate(4, seed);
      const adjective = defined(ADJECTIVES.find((word) => adjectiveForms(word).includes(exercise.correctOptionId)));
      for (const id of optionIds(4, seed)) {
        expect(adjectiveForms(adjective)).toContain(id);
      }
    }
  });

  it('agrees the verb with its subject at level 5', () => {
    const plural = SEEDS.map((seed) => generate(5, seed)).filter(
      (exercise) => exercise.caption?.startsWith('Les enfants') === true,
    );
    expect(plural.length).toBeGreaterThan(0);
    for (const exercise of plural) {
      expect(exercise.correctOptionId).toMatch(/(ent|sont|ont)$/);
    }
  });

  it.each(DIFFICULTIES)('offers the configured number of options at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      expect(exercise.options).toHaveLength(AGREEMENT_LEVELS[difficulty].options);
      expect(exercise.subject).toBe(exercise.caption);
    }
  });

  it('writes each tricky plural differently from its trap', () => {
    for (const word of TRICKY_PLURALS) {
      expect(new Set([word.singular, word.plural, word.wrong]).size).toBe(3);
    }
  });
});
