import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';

import { buildSentence, interchangeable, type SentenceOptions } from './sentence';

const FULL: SentenceOptions = { adjectives: true, pronounSubjects: true, plurals: true, tenses: ['present'] };

describe('interchangeable', () => {
  it('only lets noun groups that agree the same way swap places', () => {
    expect(
      interchangeable({ gender: 'masculine', number: 'singular' }, { gender: 'masculine', number: 'singular' }),
    ).toBe(true);
    expect(interchangeable({ gender: 'masculine', number: 'plural' }, { gender: 'feminine', number: 'plural' })).toBe(
      true,
    );
    expect(
      interchangeable({ gender: 'masculine', number: 'singular' }, { gender: 'feminine', number: 'singular' }),
    ).toBe(false);
    expect(
      interchangeable({ gender: 'masculine', number: 'singular' }, { gender: 'masculine', number: 'plural' }),
    ).toBe(false);
  });
});

describe('buildSentence', () => {
  it('never uses the same determiner for the subject and the object', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const tokens = buildSentence(createSeededRandom(seed), { ...FULL, pronounSubjects: false });
      const determiners = tokens.filter((token) => token.wordClass === 'déterminant').map((token) => token.text);
      const plural = (word: string) => ['les', 'des'].includes(word);
      expect(determiners).toHaveLength(2);
      expect(plural(determiners[0] ?? '') && plural(determiners[1] ?? '')).toBe(false);
    }
  });

  it('gives the verb a wrongly agreed trap', () => {
    const verb = buildSentence(createSeededRandom(3), FULL).find((token) => token.wordClass === 'verbe');
    expect(verb?.trap).toBeDefined();
    expect(verb?.trap).not.toBe(verb?.text);
  });
});
