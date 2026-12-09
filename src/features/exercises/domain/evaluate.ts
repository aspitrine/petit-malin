import { isCodeSolution } from './code/program';
import { isEventsSolution } from './events';
import { sameCells, samePosition, walk } from './grid';
import { isBridgeSolution } from './logic/bridges';
import { isDanceSolution } from './logic/dance';
import { isDebugSolution } from './logic/debug';
import { isFactorySolution } from './logic/factory';
import { isTrainSolution } from './logic/train';
import { isTreasureSolution } from './logic/treasure';
import { isMemorySolution } from './memory';
import { isParkingSolution } from './parking';
import { isSortSolution } from './sort';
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
    case 'events':
      return answer.kind === 'events' && isEventsSolution(exercise, answer.rules);
    case 'dance':
      return answer.kind === 'dance' && isDanceSolution(exercise, answer.motif, answer.repetitions);
    case 'factory':
      return answer.kind === 'factory' && isFactorySolution(exercise, answer.rules, answer.leftOnMatch);
    case 'bridge':
      return answer.kind === 'bridge' && isBridgeSolution(exercise, answer.moves);
    case 'debug':
      return answer.kind === 'debug' && isDebugSolution(exercise, answer.program);
    case 'code':
      return answer.kind === 'code' && isCodeSolution(exercise, answer.program);
    case 'train':
      return answer.kind === 'train' && isTrainSolution(exercise, answer.wagons);
    case 'treasure':
      return answer.kind === 'treasure' && isTreasureSolution(exercise, answer.guesses);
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
    case 'sort':
      return answer.kind === 'sort' && isSortSolution(exercise, answer.placements);
    case 'memory':
      return answer.kind === 'memory' && isMemorySolution(exercise, answer.pairs);
  }
}
