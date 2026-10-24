import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';

import { ANIMALS, babyAnimalsGenerator } from './babyAnimalsGame';

describe('babyAnimalsGenerator', () => {
  it('asks for the cry first', () => {
    const exercise = babyAnimalsGenerator.generate(1, createSeededRandom(3));
    const animal = ANIMALS.find((candidate) => candidate.picture === exercise.correctOptionId);
    expect(exercise.instruction).toBe(`Qui fait « ${animal?.cry ?? ''} » ?`);
  });

  it('then asks whose baby it is', () => {
    const exercise = babyAnimalsGenerator.generate(4, createSeededRandom(3));
    const animal = ANIMALS.find((candidate) => candidate.picture === exercise.correctOptionId);
    expect(exercise.instruction.toLowerCase()).toBe(`${animal?.baby ?? ''} est le petit de qui ?`);
  });
});
