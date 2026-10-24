import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { encodeRow, mistakes, pixelsGenerator, type Picture } from './pixelsGame';

describe('pixelsGenerator', () => {
  it.each<readonly [readonly boolean[], readonly number[]]>([
    [
      [false, true, true, true, false],
      [1, 3, 1],
    ],
    [
      [true, true, false],
      [0, 2, 1],
    ],
    [[false, false], [2]],
  ])('codes runs starting with blank cells', (row, code) => {
    expect(encodeRow(row)).toEqual(code);
  });

  it('never offers the picture with its colours swapped, nor the picture itself', () => {
    const picture: Picture = [[true, false, true, true, false]];
    const key = (value: Picture) => JSON.stringify(value);
    for (let seed = 1; seed <= 30; seed++) {
      const keys = mistakes(createSeededRandom(seed), picture).map(key);
      expect(keys).not.toContain(key(picture));
      expect(keys).not.toContain(key([[false, true, false, false, true]]));
    }
  });

  it.each(DIFFICULTIES)('offers three different pictures or codes at level %i', (level) => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = pixelsGenerator.generate(level, createSeededRandom(seed));
      expect(new Set(exercise.options.map((option) => option.id)).size).toBe(3);
      expect(exercise.options[0]?.display.kind).toBe(level === 4 ? 'program' : 'coordinates');
    }
  });
});
