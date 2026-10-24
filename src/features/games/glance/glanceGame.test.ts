import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';

import { FLASH_MS, glanceGenerator, MAX_COUNT } from './glanceGame';

describe('glanceGenerator', () => {
  it.each(DIFFICULTIES)('flashes a small collection at level %i', (level) => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = glanceGenerator.generate(level, createSeededRandom(seed));
      const shown = defined(exercise.prompt[0]);
      const count = shown.kind === 'picture' ? (shown.count ?? 1) : 0;
      expect(count).toBeGreaterThanOrEqual(1);
      expect(count).toBeLessThanOrEqual(MAX_COUNT[level]);
      expect(exercise.correctOptionId).toBe(String(count));
      expect(exercise.flashMs).toBe(FLASH_MS[level]);
    }
  });
});
