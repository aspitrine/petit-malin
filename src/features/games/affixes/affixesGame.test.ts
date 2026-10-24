import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';

import { affixesGenerator } from './affixesGame';

describe('affixesGenerator', () => {
  it('starts with negative prefixes and reads the word alone', () => {
    const exercise = affixesGenerator.generate(1, createSeededRandom(3));
    expect(exercise.instruction).toBe('Trouve le contraire avec un préfixe.');
    expect(exercise.caption).toMatch(/→ ___$/);
    expect(exercise.speech).not.toContain('→');
    expect(exercise.options).toHaveLength(3);
  });

  it('ends with guessing the meaning of a word', () => {
    expect(affixesGenerator.generate(5, createSeededRandom(8)).instruction).toBe('Que veut dire ce mot ?');
  });
});
