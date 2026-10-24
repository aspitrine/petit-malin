import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { conjugationPlusGenerator } from './conjugationPlusGame';

const generate = (level: 1 | 2 | 3 | 4 | 5, seed: number) =>
  conjugationPlusGenerator.generate(level, createSeededRandom(seed));

describe('conjugationPlusGenerator', () => {
  it.each(DIFFICULTIES)('level %i always offers four different answers', (level) => {
    for (let seed = 1; seed <= 60; seed++) {
      const exercise = generate(level, seed);
      expect(new Set(exercise.options.map((option) => option.id)).size).toBe(4);
      expect(exercise.caption).toContain('___');
    }
  });

  it('names the tense of each level', () => {
    expect(generate(1, 1).instruction).toContain('au présent');
    expect(generate(2, 1).instruction).toContain('au passé simple');
    expect(generate(3, 1).instruction).toMatch(/au (plus-que-parfait|futur antérieur)/);
    expect(generate(4, 1).instruction).toContain('au conditionnel présent');
    expect(generate(5, 1).instruction).toContain("à l'impératif");
  });

  it('writes the imperative without a subject', () => {
    expect(generate(5, 3).caption).toMatch(/^\((tu|nous|vous)\) ___ .+ !$/);
  });
});
