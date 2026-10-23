import { describe, expect, it } from 'vitest';

import { at } from '@/shared/lib/collections';
import { PICTURES } from '@/shared/visual/visual';

import { endsWithMuteE, WORDS, wordOption, type Word } from './wordBank';

describe('word bank', () => {
  it('has unique words', () => {
    const texts = WORDS.map((word) => word.text);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.each(WORDS.map((word): readonly [string, Word] => [word.text, word]))(
    '%s: syllables rebuild the word',
    (_, word) => {
      expect(word.syllables.join('')).toBe(word.text);
    },
  );

  it.each(WORDS.map((word): readonly [string, Word] => [word.text, word]))(
    '%s: starts with its initial sound (mute h ignored)',
    (_, word) => {
      expect(word.text.replace(/^h/, '').startsWith(word.initialSound)).toBe(true);
    },
  );

  it('has an illustration id for every word', () => {
    expect(WORDS.every((word) => PICTURES.includes(word.picture))).toBe(true);
  });
});

describe('endsWithMuteE', () => {
  const word = (text: string): Word => ({ text, picture: 'cat', syllables: [text], initialSound: '' });

  it.each(['banane', 'lune', 'tomate', 'orange', 'hélicoptère', 'lunettes'])('%s ends with a mute e', (text) => {
    expect(endsWithMuteE(word(text))).toBe(true);
  });

  it.each(['chat', 'fusée', 'tortue', 'pluie', 'parapluie', 'bateau', 'ananas', 'ours'])('%s does not', (text) => {
    expect(endsWithMuteE(word(text))).toBe(false);
  });
});

describe('wordOption', () => {
  it('shows the picture and reads the word', () => {
    expect(wordOption(at(WORDS, 0))).toEqual({
      id: 'chat',
      display: { kind: 'picture', picture: 'cat' },
      accessibilityLabel: 'chat',
    });
  });
});
