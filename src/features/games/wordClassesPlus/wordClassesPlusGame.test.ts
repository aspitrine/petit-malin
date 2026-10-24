import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';

import { wordClassesPlusGenerator } from './wordClassesPlusGame';
import { WORD_CLASS_ITEMS } from './wordClassesPlusItems';

describe('wordClassesPlusGenerator', () => {
  it('names the word to classify, which is in the sentence', () => {
    for (const item of WORD_CLASS_ITEMS) expect(item.caption).toContain(item.word);
    const exercise = wordClassesPlusGenerator.generate(1, createSeededRandom(4));
    expect(exercise.instruction).toMatch(/^Quelle est la classe du mot « .+ » \?$/);
    expect(exercise.options.map((option) => option.id).sort()).toEqual(['adjectif', 'adverbe', 'verbe']);
  });
});
