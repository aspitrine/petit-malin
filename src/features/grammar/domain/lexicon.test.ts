import { describe, expect, it } from 'vitest';

import {
  ADJECTIVES,
  adjectiveForm,
  adjectiveForms,
  definiteArticle,
  indefiniteArticle,
  NOUNS,
  nounForm,
  type Gender,
  type GrammaticalNumber,
} from './lexicon';

const petit = ADJECTIVES[0];

describe('lexicon', () => {
  it('starts every noun with a consonant, so articles never elide', () => {
    for (const noun of NOUNS) {
      expect(noun.singular).toMatch(/^[^aeiouyéèêâîôûh]/u);
    }
  });

  it('gives every adjective four different forms', () => {
    for (const adjective of ADJECTIVES) {
      expect(adjectiveForms(adjective)).toHaveLength(4);
    }
  });

  it.each<readonly [Gender, GrammaticalNumber, string, string, string]>([
    ['masculine', 'singular', 'petit', 'le', 'un'],
    ['feminine', 'singular', 'petite', 'la', 'une'],
    ['masculine', 'plural', 'petits', 'les', 'des'],
    ['feminine', 'plural', 'petites', 'les', 'des'],
  ])('agrees in the %s %s', (gender, number, adjective, definite, indefinite) => {
    expect(petit === undefined ? '' : adjectiveForm(petit, gender, number)).toBe(adjective);
    expect(definiteArticle(gender, number)).toBe(definite);
    expect(indefiniteArticle(gender, number)).toBe(indefinite);
  });

  it('writes nouns in the singular and the plural', () => {
    const cheval = NOUNS.find((noun) => noun.singular === 'cheval');
    expect(cheval === undefined ? [] : [nounForm(cheval, 'singular'), nounForm(cheval, 'plural')]).toEqual([
      'cheval',
      'chevaux',
    ]);
  });
});
