import { sameCells, samePosition, walk } from './grid';
import { isParkingSolution } from './parking';
import type { Answer, Direction, Exercise, PathExercise } from './types';

export function isPathSolution(exercise: PathExercise, moves: readonly Direction[]): boolean {
  if (moves.length === 0 || moves.length > exercise.maxMoves) {
    return false;
  }
  const result = walk(exercise, exercise.start, moves);
  return result.status === 'completed' && samePosition(result.position, exercise.target);
}

/** Exhaustive switch: adding an exercise kind fails compilation until it is evaluated here. */
export function evaluateAnswer(exercise: Exercise, answer: Answer): boolean {
  switch (exercise.kind) {
    case 'choice':
      return answer.kind === 'choice' && answer.optionId === exercise.correctOptionId;
    case 'path':
      return answer.kind === 'path' && isPathSolution(exercise, answer.moves);
    case 'spelling':
      return answer.kind === 'spelling' && answer.letters.join('') === exercise.word;
    case 'order':
      return (
        answer.kind === 'order' &&
        answer.pieces.length === exercise.solution.length &&
        answer.pieces.every((piece, index) => piece === exercise.solution[index])
      );
    case 'grid':
      return answer.kind === 'grid' && sameCells(answer.cells, exercise.solution);
    case 'parking':
      return answer.kind === 'parking' && isParkingSolution(exercise, answer.moves);
  }
}
