import type { SessionStatus } from '@/features/session/application/GameSessionService';

import type { Answer, Exercise } from '../domain/types';

export interface ExerciseViewProps<E extends Exercise = Exercise> {
  readonly exercise: E;
  readonly status: SessionStatus;
  readonly onAnswer: (answer: Answer) => void;
  readonly animateCorrection?: boolean;
}

export function isInteractive(status: SessionStatus): boolean {
  return status === 'answering' || status === 'retry';
}

/** Once a round is over (won or revealed), the solution is shown. */
export function showsSolution(status: SessionStatus): boolean {
  return status === 'correct' || status === 'revealed';
}
