import { describe, expect, it } from 'vitest';

import type { TrainExercise } from '../types';
import { isTrainSolution, moveWagon, solveTrain } from './train';

const exercise: TrainExercise = { kind: 'train', instruction: '', wagons: [3, 1, 2] };

describe('train ordering', () => {
  it('inserts a wagon into a new slot without losing or duplicating its neighbours', () => {
    expect(moveWagon(exercise.wagons, 0, 2)).toEqual([1, 2, 3]);
    expect(moveWagon(exercise.wagons, 2, 0)).toEqual([2, 3, 1]);
    expect(moveWagon(exercise.wagons, 1, 1)).toEqual(exercise.wagons);
    expect(exercise.wagons).toEqual([3, 1, 2]);
  });
  it('ignores destinations outside the train or partial indexes', () => {
    for (const [from, to] of [
      [-1, 0],
      [0, -1],
      [5, 0],
      [0, 5],
      [0.5, 1],
      [1, 0.5],
    ]) {
      expect(moveWagon(exercise.wagons, from ?? -1, to ?? -1)).toEqual(exercise.wagons);
    }
  });
  it('rejects a missing order instead of throwing', () => {
    expect(isTrainSolution(exercise, undefined)).toBe(false);
  });

  it('accepts only the complete sorted train', () => {
    expect(solveTrain(exercise)).toEqual([1, 2, 3]);
    expect(isTrainSolution(exercise, [1, 2, 3])).toBe(true);
    expect(isTrainSolution(exercise, exercise.wagons)).toBe(false);
    expect(isTrainSolution(exercise, [1, 2])).toBe(false);
    expect(isTrainSolution(exercise, [1, 1, 3])).toBe(false);
  });
});
