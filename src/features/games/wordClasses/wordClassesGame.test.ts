import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { buildSentence, sentenceText } from '@/features/grammar/domain/sentence';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { WORD_CLASS_LEVELS, wordClassesGenerator } from './wordClassesGame';

const generate = (difficulty: Difficulty, seed: number) =>
  wordClassesGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 80 }, (_, index) => index + 1);

describe('buildSentence', () => {
  it('builds "subject + verb + noun group" without adjectives at level 1', () => {
    for (const seed of SEEDS) {
      const classes = buildSentence(createSeededRandom(seed), WORD_CLASS_LEVELS[1]).map((token) => token.wordClass);
      expect(classes).toEqual(['déterminant', 'nom', 'verbe', 'déterminant', 'nom']);
    }
  });

  it('adds exactly one adjective from level 2', () => {
    for (const seed of SEEDS) {
      const tokens = buildSentence(createSeededRandom(seed), WORD_CLASS_LEVELS[2]);
      expect(tokens.filter((token) => token.wordClass === 'adjectif')).toHaveLength(1);
    }
  });

  it('agrees the verb with a plural subject', () => {
    for (const seed of SEEDS) {
      const tokens = buildSentence(createSeededRandom(seed), WORD_CLASS_LEVELS[4]);
      const verb = tokens.find((token) => token.wordClass === 'verbe');
      const plural = ['les', 'des', 'ils', 'elles'].includes(tokens[0]?.text ?? '');
      expect(verb?.text.endsWith('ent')).toBe(plural);
    }
  });

  it('writes the sentence with a capital letter and a full stop', () => {
    expect(
      sentenceText([
        { text: 'le', wordClass: 'déterminant' },
        { text: 'chat', wordClass: 'nom' },
        { text: 'dort', wordClass: 'verbe' },
      ]),
    ).toBe('Le chat dort.');
  });
});

describe('wordClassesGenerator', () => {
  it.each(DIFFICULTIES)('asks about a word of the sentence among the classes of level %i', (difficulty) => {
    const asked = new Set<string>();
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      const word = capture(exercise.instruction, /« (?<word>.+) »/u)('word');
      expect(exercise.caption?.toLowerCase().split(/[ .]/)).toContain(word);
      expect(exercise.prompt).toEqual([{ kind: 'text', text: word }]);
      expect(exercise.options.map((option) => option.id).sort()).toEqual(
        [...WORD_CLASS_LEVELS[difficulty].classes].sort(),
      );
      asked.add(exercise.correctOptionId);
    }
    expect(asked).toEqual(new Set(WORD_CLASS_LEVELS[difficulty].classes));
  });

  it('uses other tenses at level 5', () => {
    const captions = SEEDS.map((seed) => generate(5, seed).caption ?? '');
    expect(captions.some((caption) => /(ait|aient|era|eront) /u.test(caption))).toBe(true);
  });
});
