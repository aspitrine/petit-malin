import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { lineTraps, numberLineGenerator } from './numberLineGame';

const generate = (difficulty: Difficulty, seed: number) =>
  numberLineGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);

describe('numberLineGenerator', () => {
  it.each(DIFFICULTIES)('points the arrow at an unlabelled graduation at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      const [visual] = exercise.prompt;
      const line = visual?.kind === 'numberLine' ? visual : { min: 0, max: 0, step: 1, labels: [], marked: Number.NaN };
      expect(exercise.correctOptionId).toBe(String(line.marked));
      expect(line.marked).toBeGreaterThan(line.min);
      expect(line.marked).toBeLessThan(line.max);
      expect((line.marked - line.min) % line.step).toBe(0);
      expect(line.labels).not.toContain(line.marked);
    }
  });

  it.each<readonly [Difficulty, number]>([
    [1, 1],
    [3, 10],
    [4, 1],
  ])('graduates the line at level %i every %i', (difficulty, step) => {
    for (const seed of SEEDS) {
      expect(generate(difficulty, seed).prompt[0]).toMatchObject({ kind: 'numberLine', step });
    }
  });

  it('zooms on a window that does not start at 0 at level 4', () => {
    for (const seed of SEEDS) {
      const [visual] = generate(4, seed).prompt;
      expect(visual?.kind === 'numberLine' ? visual.min : 0).toBeGreaterThan(0);
    }
  });

  it('offers counting mistakes as traps', () => {
    expect(lineTraps({ min: 40, max: 50, step: 1, labels: [40, 50] }, 47)).toEqual([48, 46, 43, 47, 57]);
  });
});
