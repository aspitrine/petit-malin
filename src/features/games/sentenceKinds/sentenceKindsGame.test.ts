import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';

import { sentenceKindsGenerator } from './sentenceKindsGame';

describe('sentenceKindsGenerator', () => {
  it('asks for the type of a sentence first', () => {
    const exercise = sentenceKindsGenerator.generate(1, createSeededRandom(1));
    expect(exercise.options).toHaveLength(4);
  });

  it('then asks to write the negative form', () => {
    const exercise = sentenceKindsGenerator.generate(3, createSeededRandom(1));
    expect(exercise.instruction).toBe('Mets la phrase à la forme négative.');
    expect(exercise.correctOptionId).toMatch(/^.+ n(e |')/);
  });
});
