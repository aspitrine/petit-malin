import { describe, expect, it } from 'vitest';

import {
  conjugate,
  ETRE,
  IRREGULAR_VERBS,
  PERSONS,
  REGULAR_VERBS,
  TENSES,
  withPronoun,
  type Tense,
  type Verb,
} from './conjugation';

const chanter: Verb = { infinitive: 'chanter', complement: 'une chanson' };
const etre: Verb = { infinitive: 'être', complement: 'là', irregular: ETRE };

describe('conjugate', () => {
  it.each<readonly [Tense, readonly string[]]>([
    ['present', ['chante', 'chantes', 'chante', 'chantons', 'chantez', 'chantent']],
    ['future', ['chanterai', 'chanteras', 'chantera', 'chanterons', 'chanterez', 'chanteront']],
    ['imperfect', ['chantais', 'chantais', 'chantait', 'chantions', 'chantiez', 'chantaient']],
    ['compoundPast', ['ai chanté', 'as chanté', 'a chanté', 'avons chanté', 'avez chanté', 'ont chanté']],
  ])('conjugates a regular verb in the %s', (tense, expected) => {
    expect(PERSONS.map((person) => conjugate(chanter, tense, person))).toEqual(expected);
  });

  it('uses the forms of irregular verbs', () => {
    expect(conjugate(etre, 'present', 'nous')).toBe('sommes');
    expect(conjugate(etre, 'imperfect', 'ils')).toBe('étaient');
    expect(conjugate(etre, 'compoundPast', 'je')).toBe('ai été');
  });

  it('gives every verb of the bank six different forms in the future', () => {
    for (const verb of [...REGULAR_VERBS, ...IRREGULAR_VERBS]) {
      for (const tense of TENSES) {
        expect(PERSONS.map((person) => conjugate(verb, tense, person)).every((form) => form.length > 0)).toBe(true);
      }
      expect(new Set(PERSONS.map((person) => conjugate(verb, 'future', person))).size).toBe(6);
    }
  });

  it('keeps the bank to verbs the regular rule conjugates correctly', () => {
    for (const verb of REGULAR_VERBS) {
      expect(verb.infinitive).toMatch(/[^gci]er$/);
    }
  });
});

describe('withPronoun', () => {
  it.each<readonly [string, string, string]>([
    ['je', 'ai', "j'ai"],
    ['je', 'aime', "j'aime"],
    ['je', 'suis', 'je suis'],
    ['tu', 'as', 'tu as'],
    ['elle', 'est', 'elle est'],
  ])('%s + %s → %s', (pronoun, form, expected) => {
    expect(withPronoun(pronoun, form)).toBe(expected);
  });
});
