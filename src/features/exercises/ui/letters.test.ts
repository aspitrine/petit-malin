import { describe, expect, it } from 'vitest';

import { isVowel } from './letters';

describe('isVowel', () => {
  it.each(['A', 'e', 'Y', 'É', 'è', 'Ô'])('%s is a vowel', (letter) => {
    expect(isVowel(letter)).toBe(true);
  });

  it.each(['B', 'c', 'Z', 'Ç'])('%s is a consonant', (letter) => {
    expect(isVowel(letter)).toBe(false);
  });
});
