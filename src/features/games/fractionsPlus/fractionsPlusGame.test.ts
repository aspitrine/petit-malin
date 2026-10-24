import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { fractionsPlusGenerator } from './fractionsPlusGame';

const generate = (level: Difficulty, seed: number) => fractionsPlusGenerator.generate(level, createSeededRandom(seed));

const valueOf = (id: string): number => {
  const [numerator = '', denominator = ''] = id.split('/');
  return Number(numerator) / Number(denominator);
};

describe('fractionsPlusGenerator', () => {
  it.each(DIFFICULTIES)('level %i offers different answers, the right one among them', (level) => {
    for (let seed = 1; seed <= 80; seed++) {
      const exercise = generate(level, seed);
      const ids = exercise.options.map((option) => option.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toContain(exercise.correctOptionId);
    }
  });

  it('asks for the biggest fraction of the same denominator', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = generate(1, seed);
      const values = exercise.options.map((option) => valueOf(option.id));
      expect(valueOf(exercise.correctOptionId)).toBe(Math.max(...values));
    }
  });

  it('compares a fraction with 1', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = generate(2, seed);
      const shown = exercise.prompt[0];
      const fraction = shown?.kind === 'text' ? valueOf(shown.text) : Number.NaN;
      const expected = fraction < 1 ? 'plus petite que 1' : fraction === 1 ? 'égale à 1' : 'plus grande que 1';
      expect(exercise.correctOptionId).toBe(expected);
    }
  });

  it('marks the answer on the number line', () => {
    const exercise = generate(3, 4);
    const line = exercise.prompt[0];
    expect(line?.kind === 'numberLine' ? line.marked : Number.NaN).toBeCloseTo(valueOf(exercise.correctOptionId));
  });

  it('turns decimal fractions into decimals and back', () => {
    const instructions = new Set(Array.from({ length: 20 }, (_, seed) => generate(4, seed).instruction));
    expect(instructions).toEqual(
      new Set(['Écris cette fraction avec une virgule.', 'Quelle fraction décimale est égale à ce nombre ?']),
    );
  });

  it('adds fractions and finds equivalent ones', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = generate(5, seed);
      const shown = exercise.prompt[0];
      if (shown?.kind !== 'text') continue;
      const expected = shown.text.includes('+')
        ? shown.text.split(' + ').reduce((sum, part) => sum + valueOf(part), 0)
        : valueOf(shown.text);
      expect(valueOf(exercise.correctOptionId)).toBeCloseTo(expected);
    }
  });
});
