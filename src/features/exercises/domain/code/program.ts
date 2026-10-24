import { isWalkable, samePosition, step, type Grid, type WalkResult } from '../grid';
import type { CodeExercise, CodeInstruction, CodeProgram, Position } from '../types';

/** The procedure is inlined wherever the main program calls it (a call inside P1 is ignored). */
export function expand(program: CodeProgram): CodeInstruction[] {
  return program.main.flatMap((instruction) =>
    instruction.op === 'call' ? program.procedure.filter((inner) => inner.op !== 'call') : [instruction],
  );
}

/** Runs a program cell by cell; a slide stops in front of a rock or the edge of the board. */
export function runCode(grid: Grid, start: Position, program: CodeProgram): WalkResult {
  const trail: Position[] = [start];
  let position = start;
  for (const [index, instruction] of expand(program).entries()) {
    if (instruction.op === 'call') continue;
    const next = step(position, instruction.direction);
    if (!isWalkable(grid, next)) {
      if (instruction.op === 'slide') continue;
      return { status: 'crashed', trail, position, failedMoveIndex: index };
    }
    position = next;
    trail.push(next);
    if (instruction.op === 'slide') {
      for (let ahead = step(position, instruction.direction); isWalkable(grid, ahead);) {
        position = ahead;
        trail.push(ahead);
        ahead = step(position, instruction.direction);
      }
    }
  }
  return { status: 'completed', trail, position };
}

const usesOnly = (exercise: CodeExercise, instructions: readonly CodeInstruction[]): boolean =>
  instructions.every((instruction) => exercise.blocks.includes(instruction.op));

export function isCodeSolution(exercise: CodeExercise, program: CodeProgram): boolean {
  if (program.main.length === 0 || program.main.length > exercise.maxMain) return false;
  if (program.procedure.length > exercise.maxProcedure) return false;
  if (program.procedure.some((instruction) => instruction.op === 'call')) return false;
  if (!usesOnly(exercise, program.main) || !usesOnly(exercise, program.procedure)) return false;
  const result = runCode(exercise, exercise.start, program);
  return result.status === 'completed' && samePosition(result.position, exercise.target);
}
