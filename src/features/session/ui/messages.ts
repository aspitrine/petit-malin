import type { Stars } from '@/features/progress/domain/progress';

import type { SessionStatus } from '../application/GameSessionService';

export const FEEDBACK_MESSAGES: Partial<Record<SessionStatus, string>> = {
  correct: 'Bravo !',
  retry: 'Presque ! Essaie encore.',
  revealed: 'Regarde, voici la bonne réponse.',
};

export function summaryMessage(stars: Stars): string {
  if (stars === 3) return 'Extraordinaire ! Tu es un champion !';
  if (stars === 2) return 'Très bien joué !';
  return "Bravo d'avoir terminé ! On continue à s'entraîner ?";
}

/** Cheers the child on a run of rounds won at the first attempt. */
export const streakMessage = (streak: number): string => `${streak} bonnes réponses d’affilée !`;
