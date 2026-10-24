import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { DEFAULT_GAMES } from '@/features/games';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';
import { createTestGame } from '@/test/testUtils';

import { getGameDemo } from './gameDemo';

describe('getGameDemo', () => {
  it.each(DEFAULT_GAMES)('provides a different real exercise at every level of $id', (game) => {
    for (const level of DIFFICULTIES) {
      const current = game.generator.generate(level, createSeededRandom(42));
      const before = JSON.stringify(current);
      const example = defined(getGameDemo(game, level, current));
      expect(example.kind).toBe(current.kind);
      expect(example).not.toEqual(current);
      expect(JSON.stringify(current)).toBe(before);
      expect(getGameDemo(game, level, current)).toEqual(example);
    }
  });

  it('omits a demo when a generator only has the active question', () => {
    const base = createTestGame();
    const exercise = base.generator.generate(1, createSeededRandom(1));
    const game = createTestGame({ generator: { generate: () => exercise } });
    expect(getGameDemo(game, 1, exercise)).toBeUndefined();
  });
});
