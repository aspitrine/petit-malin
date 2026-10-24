import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { picturesOf } from '@/shared/visual/visual';

import { eventsGenerator } from './eventsGame';

describe('eventsGenerator', () => {
  it.each(DIFFICULTIES)('shows scripts with animals at level %i', (level) => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = eventsGenerator.generate(level, createSeededRandom(seed));
      expect(exercise.prompt.flatMap(picturesOf).length).toBeGreaterThanOrEqual(2);
      expect(exercise.options).toHaveLength(3);
    }
  });

  it('agrees the pronoun with the animal', () => {
    const instructions = Array.from(
      { length: 40 },
      (_, seed) => eventsGenerator.generate(1, createSeededRandom(seed)).instruction,
    );
    expect(instructions.some((instruction) => /la .* Que fait-elle \?/.test(instruction))).toBe(true);
    expect(instructions.some((instruction) => /le .* Que fait-il \?/.test(instruction))).toBe(true);
    expect(instructions.every((instruction) => !/la .* Que fait-il/.test(instruction))).toBe(true);
  });

  it('asks who was touched with pictures at level 3', () => {
    const exercise = eventsGenerator.generate(3, createSeededRandom(4));
    expect(exercise.options.every((option) => option.display.kind === 'picture')).toBe(true);
  });
});
