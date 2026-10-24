import { DIRECTIONS, samePosition, walk } from '../grid';
import type { DebugExercise, Direction } from '../types';

export function isDebugSolution(exercise: DebugExercise, program: readonly Direction[]): boolean {
  if (
    program.length !== exercise.program.length ||
    program.filter((move, index) => move !== exercise.program[index]).length !== 1
  )
    return false;
  const result = walk(exercise, exercise.start, program);
  return result.status === 'completed' && samePosition(result.position, exercise.target);
}

export function solveDebug(exercise: DebugExercise): Direction[] | null {
  for (let index = 0; index < exercise.program.length; index++) {
    for (const direction of DIRECTIONS) {
      const program = exercise.program.map((move, position) => (position === index ? direction : move));
      if (isDebugSolution(exercise, program)) return program;
    }
  }
  return null;
}
