import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { secretMessagesGenerator, shift } from './secretMessagesGame';

describe('secretMessagesGenerator', () => {
  it('moves letters forward and wraps after Z', () => {
    expect(shift('CHAT', 2)).toBe('EJCV');
    expect(shift('ZOO', 1)).toBe('APP');
    expect(shift(shift('ROBOT', 4), -4)).toBe('ROBOT');
  });

  it.each(DIFFICULTIES)('decodes, codes or finds the key at level %i', (level) => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = secretMessagesGenerator.generate(level, createSeededRandom(seed));
      expect(exercise.options).toHaveLength(3);
      expect(exercise.caption === undefined).toBe(level === 3 || level === 5);
    }
  });
});
