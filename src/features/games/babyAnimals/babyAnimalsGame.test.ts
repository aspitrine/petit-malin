import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';

import { ANIMALS, babyAnimalsGenerator } from './babyAnimalsGame';

describe('babyAnimalsGenerator', () => {
  it('asks for the cry first', () => {
    const exercise = babyAnimalsGenerator.generate(1, createSeededRandom(3));
    const animal = ANIMALS.find((candidate) => candidate.picture === exercise.correctOptionId);
    expect(exercise.instruction).toBe(`Qui fait « ${animal?.cry ?? ''} » ?`);
    expect(exercise.speech).toBe(`Qui fait ${animal?.spoken ?? animal?.cry ?? ''} ?`);
  });

  it.each(ANIMALS.map((animal) => [animal.picture, animal.spoken ?? animal.cry]))(
    'gives the narrator a cry it can say for %s',
    (_animal, spoken) => {
      // Speech engines spell out doubled letters and words without a vowel.
      expect(spoken).not.toMatch(/(.)\1/u);
      for (const word of spoken.split(/[\s,-]+/u).filter(Boolean)) expect(word).toMatch(/[aeiouyéèêâîôû]/iu);
    },
  );

  it('then asks whose baby it is', () => {
    const exercise = babyAnimalsGenerator.generate(4, createSeededRandom(3));
    const animal = ANIMALS.find((candidate) => candidate.picture === exercise.correctOptionId);
    expect(exercise.instruction.toLowerCase()).toBe(`${animal?.baby ?? ''} est le petit de qui ?`);
    expect(exercise.speech).toBeUndefined();
  });
});
