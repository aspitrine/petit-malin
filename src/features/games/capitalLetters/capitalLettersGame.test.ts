import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { capitalLettersGenerator, LETTERS, LOOK_ALIKES } from './capitalLettersGame';

describe('capitalLettersGenerator', () => {
  it.each(DIFFICULTIES)('asks for a letter of the level %i', (level) => {
    const exercise = capitalLettersGenerator.generate(level, createSeededRandom(level));
    expect(LETTERS[level]).toContain(exercise.correctOptionId);
  });

  it('shows the model to the youngest, then only names it', () => {
    expect(capitalLettersGenerator.generate(1, createSeededRandom(1)).prompt).toHaveLength(1);
    const named = capitalLettersGenerator.generate(3, createSeededRandom(1));
    expect(named.prompt).toEqual([]);
    expect(named.speech).toBe(`Montre la lettre « ${named.correctOptionId} ».`);
    expect(named.instruction).not.toContain(named.correctOptionId);
  });

  it('traps the oldest with look-alike letters', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = capitalLettersGenerator.generate(5, createSeededRandom(seed));
      const twins = LOOK_ALIKES[exercise.correctOptionId] ?? [];
      const ids = new Set(exercise.options.map((option) => option.id));
      expect(twins.filter((twin) => ids.has(twin))).toHaveLength(Math.min(twins.length, 2));
    }
  });
});
