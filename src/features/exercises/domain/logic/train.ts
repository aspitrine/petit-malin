import { at } from '@/shared/lib/collections';

import type { TrainExercise } from '../types';

/** Move one wagon into a new slot; the wagons between its old and new slots shift by one. */
export function moveWagon(wagons: readonly number[], from: number, to: number): number[] {
  const next = [...wagons];
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 ||
    from >= wagons.length ||
    to < 0 ||
    to >= wagons.length
  )
    return next;
  const wagon = at(wagons, from);
  next.splice(from, 1);
  next.splice(to, 0, wagon);
  return next;
}

export function solveTrain(exercise: TrainExercise): number[] {
  return [...exercise.wagons].sort((a, b) => a - b);
}

export function isTrainSolution(exercise: TrainExercise, wagons: unknown): boolean {
  if (!Array.isArray(wagons) || !wagons.every((wagon: unknown): wagon is number => typeof wagon === 'number'))
    return false;
  const solution = solveTrain(exercise);
  return wagons.length === solution.length && wagons.every((wagon, index) => wagon === solution[index]);
}
