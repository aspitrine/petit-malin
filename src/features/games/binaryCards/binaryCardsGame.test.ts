import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { binaryCardsGenerator, bitsOf, valueOf } from './binaryCardsGame';

describe('binaryCardsGenerator', () => {
  it('converts between numbers and cards', () => {
    expect(bitsOf(22, 5)).toEqual([true, false, true, true, false]);
    expect(valueOf([true, false, true, true, false])).toBe(22);
  });

  it.each(DIFFICULTIES)('asks for a number or for cards at level %i', (level) => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = binaryCardsGenerator.generate(level, createSeededRandom(seed));
      expect(exercise.options.every((option) => option.display.kind === (level === 4 ? 'binary' : 'text'))).toBe(true);
      expect(exercise.options.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('writes the number in binary at level 5', () => {
    const exercise = binaryCardsGenerator.generate(5, createSeededRandom(2));
    const written = exercise.prompt[0];
    expect(written?.kind === 'text' && valueOf(written.text.split('').map((digit) => digit === '1'))).toBe(
      Number(exercise.correctOptionId),
    );
  });
});
