import { solveBridges } from '@/features/exercises/domain/logic/bridges';
import { solveDebug } from '@/features/exercises/domain/logic/debug';
import { solveTrain } from '@/features/exercises/domain/logic/train';
import { solveTreasure } from '@/features/exercises/domain/logic/treasure';
import type { Answer, Exercise } from '@/features/exercises/domain/types';
import { defined } from '@/shared/test/assert';

export function logicAnswer(exercise: Exercise): Answer {
  switch (exercise.kind) {
    case 'dance':
      return { kind: 'dance', motif: exercise.motif, repetitions: exercise.repetitions };
    case 'factory':
      return { kind: 'factory', rules: exercise.rules, leftOnMatch: exercise.leftOnMatch };
    case 'bridge':
      return { kind: 'bridge', moves: defined(solveBridges(exercise)) };
    case 'debug':
      return { kind: 'debug', program: defined(solveDebug(exercise)) };
    case 'code':
      return { kind: 'code', program: exercise.solution };
    case 'train':
      return { kind: 'train', wagons: solveTrain(exercise) };
    case 'treasure':
      return { kind: 'treasure', guesses: solveTreasure(exercise) };
    case 'choice':
    case 'path':
    case 'order':
    case 'spelling':
    case 'grid':
    case 'parking':
      throw new Error('Not a logic extension');
  }
}
