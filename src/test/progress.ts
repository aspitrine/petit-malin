import { byLevel, type Difficulty } from '@/features/exercises/domain/types';
import type { GameProgress, Stars } from '@/features/progress/domain/progress';

/** Progress of a game with the given best stars per level (others at 0). */
export function gameProgress(gameId: string, stars: Partial<Record<Difficulty, Stars>> = {}, plays = 1): GameProgress {
  return { gameId, stars: byLevel((level) => stars[level] ?? 0), plays };
}
