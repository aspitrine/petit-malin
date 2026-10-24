import { literals } from '@/shared/lib/collections';

import type { DanceAction, DanceExercise } from '../types';

export const DANCE_ACTIONS = literals('hop', 'turn', 'clap', 'left', 'right');
export const DANCE_LABELS: Record<DanceAction, string> = {
  hop: 'Saute',
  turn: 'Tourne',
  clap: 'Tape des mains',
  left: 'Pas à gauche',
  right: 'Pas à droite',
};

export function expandDance(motif: readonly DanceAction[], repetitions: number): DanceAction[] {
  return Array.from({ length: repetitions }, () => motif).flat();
}

export function isDanceSolution(exercise: DanceExercise, motif: readonly DanceAction[], repetitions: number): boolean {
  if (
    !Number.isInteger(repetitions) ||
    repetitions < 1 ||
    repetitions > 4 ||
    motif.length === 0 ||
    motif.length > exercise.motif.length
  )
    return false;
  const target = expandDance(exercise.motif, exercise.repetitions);
  const result = expandDance(motif, repetitions);
  return result.length === target.length && result.every((action, index) => action === target[index]);
}
