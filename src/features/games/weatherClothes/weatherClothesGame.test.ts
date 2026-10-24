import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { WEATHERS, weatherClothesGenerator } from './weatherClothesGame';

const weatherOf = (id: string) => WEATHERS.find((weather) => weather.clothes.some((item) => item.id === id));

describe('weatherClothesGenerator', () => {
  it.each(DIFFICULTIES)('offers a single garment for the weather at level %i', (level) => {
    for (let seed = 1; seed <= 15; seed++) {
      const exercise = weatherClothesGenerator.generate(level, createSeededRandom(seed));
      const weather = weatherOf(exercise.correctOptionId);
      expect(exercise.prompt[0]).toEqual({ kind: 'picture', picture: weather?.picture });
      expect(exercise.options.filter((option) => weatherOf(option.id) === weather)).toHaveLength(1);
    }
  });
});
