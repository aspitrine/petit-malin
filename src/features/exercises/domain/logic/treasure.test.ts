import { describe, expect, it } from 'vitest';

import type { TreasureExercise } from '../types';
import { isTreasureSolution, solveTreasure, treasureRange } from './treasure';

const exercise: TreasureExercise = {
  kind: 'treasure',
  instruction: '',
  first: 10,
  count: 15,
  target: 22,
  maxGuesses: 4,
};

describe('treasure search', () => {
  it('narrows the remaining interval on either side and on discovery', () => {
    expect(treasureRange(exercise, [])).toEqual({ min: 10, max: 24 });
    expect(treasureRange(exercise, [17])).toEqual({ min: 18, max: 24 });
    expect(treasureRange(exercise, [17, 23])).toEqual({ min: 18, max: 22 });
    expect(treasureRange(exercise, [22])).toEqual({ min: 22, max: 22 });
  });
  it('can find every house within the budget using midpoint guesses', () => {
    for (let target = 10; target <= 24; target++) {
      const puzzle = { ...exercise, target };
      const guesses = solveTreasure(puzzle);
      expect(guesses.length).toBeLessThanOrEqual(4);
      expect(isTreasureSolution(puzzle, guesses)).toBe(true);
    }
  });
  it('rejects guesses outside the remaining interval, repeats, fractions and over-budget answers', () => {
    for (const guesses of [
      [],
      [22, 23],
      [17, 17, 22],
      [17, 11, 22],
      [25, 22],
      [10.5, 22],
      [10],
      [10, 11, 12, 13, 22],
    ]) {
      expect(isTreasureSolution(exercise, guesses)).toBe(false);
    }
  });
});
