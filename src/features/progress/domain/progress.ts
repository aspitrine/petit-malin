import { byLevel, DIFFICULTIES, nextLevel, previousLevel, type Difficulty } from '@/features/exercises/domain/types';

export type Stars = 0 | 1 | 2 | 3;

export const STAR_VALUES: readonly Stars[] = [0, 1, 2, 3];
export const MAX_STARS_PER_LEVEL = 3;

/** Stars needed on a level to open the next one. */
export const UNLOCK_STARS: Stars = 2;

export interface RoundResult {
  readonly correct: boolean;
  /** Number of answers given for this round (1 = success on first try). */
  readonly attempts: number;
}

export interface SessionSummary {
  readonly gameId: string;
  readonly difficulty: Difficulty;
  readonly rounds: readonly RoundResult[];
  readonly fixedLevel?: { readonly id: string; readonly next: number | null };
}

export type LevelStars = Readonly<Record<Difficulty, Stars>>;

export interface GameProgress {
  readonly gameId: string;
  /** Best stars earned on each level; 0 means the level has not been finished yet. */
  readonly stars: LevelStars;
  readonly plays: number;
  readonly fixedLevels?: Readonly<Record<string, Stars>>;
}

export type ProgressSnapshot = Readonly<Record<string, GameProgress>>;

/** Finishing a session always earns at least one star: effort is rewarded, never punished. */
export function computeStars(rounds: readonly RoundResult[]): Stars {
  if (rounds.length === 0) return 0;
  const firstTry = rounds.filter((round) => round.correct && round.attempts === 1).length;
  const ratio = firstTry / rounds.length;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

export function sessionStars(summary: SessionSummary): Stars {
  if (summary.fixedLevel && (summary.rounds.length !== 1 || !summary.rounds.every((round) => round.correct))) return 0;
  return computeStars(summary.rounds);
}

const bestOf = (a: Stars, b: Stars): Stars => (a >= b ? a : b);

export const NO_STARS: LevelStars = byLevel((): Stars => 0);

export function initialProgress(gameId: string): GameProgress {
  return { gameId, stars: NO_STARS, plays: 0 };
}

export function progressFor(snapshot: ProgressSnapshot, gameId: string): GameProgress {
  return snapshot[gameId] ?? initialProgress(gameId);
}

/** Level 1 is always open; the next ones open with enough stars on the previous level. */
export function isUnlocked(progress: GameProgress, level: Difficulty): boolean {
  const previous = previousLevel(level);
  return previous === null || progress.stars[previous] >= UNLOCK_STARS;
}

/** The furthest open level: where the child should continue. */
export function currentLevel(progress: GameProgress): Difficulty {
  return DIFFICULTIES.reduce((reached, level) => (isUnlocked(progress, level) ? level : reached));
}

export function earnedStars(progress: GameProgress): number {
  if (progress.fixedLevels) return Object.values(progress.fixedLevels).reduce<number>((sum, stars) => sum + stars, 0);
  return DIFFICULTIES.reduce((sum, level) => sum + progress.stars[level], 0);
}

export const MAX_STARS_PER_GAME = DIFFICULTIES.length * MAX_STARS_PER_LEVEL;

export function applySession(snapshot: ProgressSnapshot, summary: SessionSummary): ProgressSnapshot {
  const previous = progressFor(snapshot, summary.gameId);
  const stars = sessionStars(summary);
  if (summary.fixedLevel) {
    const id = summary.fixedLevel.id;
    return {
      ...snapshot,
      [summary.gameId]: {
        ...previous,
        plays: previous.plays + 1,
        fixedLevels: {
          ...previous.fixedLevels,
          [id]: bestOf(previous.fixedLevels?.[id] ?? 0, stars),
        },
      },
    };
  }
  return {
    ...snapshot,
    [summary.gameId]: {
      ...previous,
      gameId: summary.gameId,
      stars: byLevel((level) =>
        level === summary.difficulty ? bestOf(previous.stars[level], stars) : previous.stars[level],
      ),
      plays: previous.plays + 1,
    },
  };
}

/** The level this session just opened, if any (to offer "next level" on the summary). */
export function unlockedBy(before: GameProgress, after: GameProgress, level: Difficulty): Difficulty | null {
  const next = nextLevel(level);
  return next !== null && !isUnlocked(before, next) && isUnlocked(after, next) ? next : null;
}

export function totalStars(snapshot: ProgressSnapshot): number {
  return Object.values(snapshot).reduce((sum, progress) => sum + earnedStars(progress), 0);
}
