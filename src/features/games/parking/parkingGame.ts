import type { ExerciseGenerator, FixedGameLevel } from '@/features/catalog/domain/types';
import { partitionByLevel } from '@/features/exercises/domain/levelPools';
import { HERO_ID } from '@/features/exercises/domain/parking';
import type { Difficulty, ParkingExercise, Vehicle } from '@/features/exercises/domain/types';
import { pick } from '@/shared/lib/random';

import { PARKING_PUZZLES, type PublishedParkingPuzzle } from './parkingPuzzles';

const MOVE_RANGES: Record<Difficulty, { min: number; max: number }> = {
  1: { min: 3, max: 5 },
  2: { min: 6, max: 8 },
  3: { min: 9, max: 12 },
  4: { min: 13, max: 17 },
  5: { min: 18, max: 24 },
};

const pools = partitionByLevel(PARKING_PUZZLES, (puzzle, level) => {
  const { min, max } = MOVE_RANGES[level];
  return puzzle.minMoves >= min && puzzle.minMoves <= max;
});

/** Decode the published starting position without changing vehicle positions or adding pieces. */
function vehiclesOf(board: string): Vehicle[] {
  return [...new Set(board)]
    .filter((id) => id !== 'o')
    .map((id) => {
      const start = board.indexOf(id);
      return {
        id: id === 'A' ? HERO_ID : id,
        col: start % 6,
        row: Math.floor(start / 6),
        length: Array.from(board).filter((cell) => cell === id).length,
        axis: board.charAt(start + 1) === id ? 'horizontal' : 'vertical',
      };
    });
}

/** Published, verified puzzles: selection is immediate and never substitutes an easier random board. */
export const parkingGenerator: ExerciseGenerator<ParkingExercise> = {
  generate(difficulty, random) {
    return exerciseOf(pick(random, pools[difficulty]));
  },
};

function exerciseOf(puzzle: PublishedParkingPuzzle): ParkingExercise {
  return {
    kind: 'parking',
    instruction: 'Fais glisser les voitures pour que la voiture rouge sorte du parking.',
    subject: puzzle.board,
    size: 6,
    vehicles: vehiclesOf(puzzle.board),
    minMoves: puzzle.minMoves,
  };
}

/** Published order is stable: never shuffle it or reuse an identity for another board. */
export const PARKING_LEVELS: readonly FixedGameLevel[] = PARKING_PUZZLES.map((puzzle) => ({
  id: puzzle.board,
  difficulty:
    puzzle.minMoves <= 5 ? 1 : puzzle.minMoves <= 8 ? 2 : puzzle.minMoves <= 12 ? 3 : puzzle.minMoves <= 17 ? 4 : 5,
  exercise: exerciseOf(puzzle),
}));
