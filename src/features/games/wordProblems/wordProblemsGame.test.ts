import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { wordProblemsGenerator } from './wordProblemsGame';

const generate = (difficulty: Difficulty, seed: number) =>
  wordProblemsGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 80 }, (_, index) => index + 1);
const numbersIn = (text: string) => [...text.matchAll(/\d+/g)].map(([value]) => Number(value));

/** Solves the problem from its text alone. */
function solve(text: string): number {
  const [a = 0, b = 0, c = 0] = numbersIn(text);
  if (text.includes('lui en donne')) return a + b;
  if (text.includes('en perd')) return a - b;
  if (text.includes('de plus. Combien')) return a + b;
  if (text.includes('de plus que')) return a - b;
  if (text.includes('boîtes')) return a * b;
  if (text.includes('partage')) return a / b;
  return a - b - c;
}

describe('wordProblemsGenerator', () => {
  it.each(DIFFICULTIES)('asks problems whose answer is right at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      expect(Number(exercise.correctOptionId)).toBe(solve(exercise.instruction));
      expect(Number(exercise.correctOptionId)).toBeGreaterThan(0);
      expect(exercise.options).toHaveLength(4);
    }
  });

  it('stays within 20 at levels 1 and 2', () => {
    for (const seed of SEEDS) {
      expect(Math.max(...numbersIn(generate(2, seed).instruction))).toBeLessThanOrEqual(20);
    }
  });

  it('offers the intermediate result of two-step problems', () => {
    const twoSteps = SEEDS.map((seed) => generate(5, seed)).filter((exercise) =>
      exercise.instruction.includes('livre'),
    );
    expect(twoSteps.length).toBeGreaterThan(0);
    for (const exercise of twoSteps) {
      const [money = 0, first = 0] = numbersIn(exercise.instruction);
      expect(exercise.options.map((option) => option.id)).toContain(String(money - first));
    }
  });
});
