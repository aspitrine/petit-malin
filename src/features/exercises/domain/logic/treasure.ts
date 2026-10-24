import type { TreasureExercise } from '../types';

export interface TreasureRange {
  readonly min: number;
  readonly max: number;
}

export function treasureRange(exercise: TreasureExercise, guesses: readonly number[]): TreasureRange {
  let min = exercise.first;
  let max = exercise.first + exercise.count - 1;
  for (const guess of guesses) {
    if (guess < exercise.target) min = Math.max(min, guess + 1);
    else if (guess > exercise.target) max = Math.min(max, guess - 1);
    else {
      min = guess;
      max = guess;
    }
  }
  return { min, max };
}

export function isTreasureSolution(exercise: TreasureExercise, guesses: readonly number[]): boolean {
  if (guesses.length === 0 || guesses.length > exercise.maxGuesses) return false;
  const seen: number[] = [];
  for (const guess of guesses) {
    const range = treasureRange(exercise, seen);
    if (!Number.isInteger(guess) || guess < range.min || guess > range.max || seen.includes(exercise.target))
      return false;
    seen.push(guess);
  }
  return guesses[guesses.length - 1] === exercise.target;
}

export function solveTreasure(exercise: TreasureExercise): number[] {
  const guesses: number[] = [];
  while (guesses[guesses.length - 1] !== exercise.target) {
    const { min, max } = treasureRange(exercise, guesses);
    guesses.push(Math.floor((min + max) / 2));
  }
  return guesses;
}
