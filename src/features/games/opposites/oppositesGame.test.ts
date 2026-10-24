import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { OPPOSITES, oppositesGenerator } from './oppositesGame';

describe('oppositesGenerator', () => {
  it('pairs every word with its contrary both ways', () => {
    for (const opposite of OPPOSITES) {
      expect(OPPOSITES.some((other) => other.word === opposite.contrary && other.contrary === opposite.word)).toBe(
        true,
      );
    }
  });

  it.each(DIFFICULTIES)('shows the word and never the contrary in the prompt at level %i', (level) => {
    for (let seed = 1; seed <= 15; seed++) {
      const exercise = oppositesGenerator.generate(level, createSeededRandom(seed));
      const correct = exercise.options.find((option) => option.id === exercise.correctOptionId);
      expect(correct?.display).not.toEqual(exercise.prompt[0]);
      expect(exercise.options.map((option) => option.accessibilityLabel)).toContain('Dessin 1');
    }
  });
});
