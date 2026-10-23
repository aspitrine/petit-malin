import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';

import { createDictationGenerator, dictationGenerator } from './dictationGame';

describe('dictationGenerator', () => {
  it('hides the picture and never shows the word', () => {
    const exercise = dictationGenerator.generate(2, createSeededRandom(1));
    expect(exercise.picture).toBeUndefined();
    expect(exercise.instruction.toUpperCase()).not.toContain(exercise.word);
  });

  it('says the word twice', () => {
    const exercise = createDictationGenerator([
      { text: 'chat', picture: 'cat', syllables: ['chat'], initialSound: 'ch' },
    ]).generate(1, createSeededRandom(1));
    expect(exercise.word).toBe('CHAT');
    expect(exercise.speech).toBe('Écris le mot : chat. Je répète : chat.');
  });

  it('keeps the spelling tiles', () => {
    const exercise = dictationGenerator.generate(4, createSeededRandom(5));
    expect(exercise.tiles.length).toBe(exercise.word.length + 2);
  });
});
