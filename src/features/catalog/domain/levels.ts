import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import {
  isUnlocked,
  MAX_STARS_PER_LEVEL,
  progressFor,
  type GameProgress,
  type ProgressSnapshot,
  type Stars,
} from '@/features/progress/domain/progress';

import type { FixedGameLevel, GameDefinition } from './types';

export interface GameLevel {
  readonly number: number;
  readonly difficulty: Difficulty;
  readonly fixed?: FixedGameLevel;
}

export function levelsOf(game: GameDefinition): readonly GameLevel[] {
  return game.fixedLevels
    ? game.fixedLevels.map((fixed, index) => ({ number: index + 1, difficulty: fixed.difficulty, fixed }))
    : DIFFICULTIES.map((difficulty) => ({ number: difficulty, difficulty }));
}

export function findLevel(game: GameDefinition, number: number): GameLevel | undefined {
  if (!Number.isInteger(number) || number < 1) return undefined;
  if (game.fixedLevels) {
    const fixed = game.fixedLevels[number - 1];
    return fixed ? { number, difficulty: fixed.difficulty, fixed } : undefined;
  }
  const difficulty = DIFFICULTIES.find((value) => value === number);
  return difficulty === undefined ? undefined : { number, difficulty };
}

export function starsForLevel(progress: GameProgress, level: GameLevel): Stars {
  return level.fixed ? (progress.fixedLevels?.[level.fixed.id] ?? 0) : progress.stars[level.difficulty];
}

export function isGameLevelUnlocked(game: GameDefinition, progress: GameProgress, number: number): boolean {
  const level = findLevel(game, number);
  if (!level) return false;
  if (!level.fixed) return isUnlocked(progress, level.difficulty);
  return (
    game.fixedLevels?.slice(0, number - 1).every((previous) => (progress.fixedLevels?.[previous.id] ?? 0) > 0) ?? false
  );
}

export function currentGameLevel(game: GameDefinition, progress: GameProgress): number {
  return levelsOf(game).reduce(
    (current, level) => (isGameLevelUnlocked(game, progress, level.number) ? level.number : current),
    1,
  );
}

export function gameStars(game: GameDefinition, progress: GameProgress): number {
  return levelsOf(game).reduce((sum, level) => sum + starsForLevel(progress, level), 0);
}

export function maxGameStars(game: GameDefinition): number {
  return levelsOf(game).length * MAX_STARS_PER_LEVEL;
}

/** Count only levels in the current catalog; old random difficulty scores are kept in storage. */
export function catalogStars(games: readonly GameDefinition[], snapshot: ProgressSnapshot): number {
  return games.reduce((sum, game) => sum + gameStars(game, progressFor(snapshot, game.id)), 0);
}
