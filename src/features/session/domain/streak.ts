import type { RoundResult } from '@/features/progress/domain/progress';

/** Rounds won at the first attempt in a row, counting back from the last one played. */
export function streakOf(rounds: readonly RoundResult[]): number {
  let streak = 0;
  for (let index = rounds.length - 1; index >= 0; index -= 1) {
    const round = rounds[index];
    if (round === undefined || !round.correct || round.attempts !== 1) break;
    streak += 1;
  }
  return streak;
}

/** From this many in a row the game shows the streak. */
export const STREAK_SHOWN = 2;
