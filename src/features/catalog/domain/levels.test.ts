import { describe, expect, it } from 'vitest';

import { PARKING_LEVELS } from '@/features/games/parking/parkingGame';
import type { GameProgress } from '@/features/progress/domain/progress';
import { gameProgress } from '@/test/progress';
import { createTestGame } from '@/test/testUtils';

import {
  catalogStars,
  currentGameLevel,
  findLevel,
  gameStars,
  isGameLevelUnlocked,
  levelsOf,
  maxGameStars,
  starsForLevel,
} from './levels';

const game = createTestGame({ fixedLevels: PARKING_LEVELS });
const first = PARKING_LEVELS.slice(0, 6);
const progress: GameProgress = {
  ...gameProgress(game.id),
  fixedLevels: Object.fromEntries(first.map((level) => [level.id, 1])),
};

describe('fixed game levels', () => {
  it('counts the current catalog consistently without turning old difficulty scores into fixed puzzle stars', () => {
    const other = createTestGame({ id: 'other' });
    expect(catalogStars([game, other], { [game.id]: progress, other: gameProgress('other', { 1: 3 }) })).toBe(9);
    expect(catalogStars([game], { [game.id]: gameProgress(game.id, { 1: 3 }) })).toBe(0);
    expect(catalogStars([game], {})).toBe(0);
  });

  it('separates numbered puzzles from the five difficulty bands', () => {
    expect(levelsOf(game)).toHaveLength(75);
    expect(findLevel(game, 6)).toMatchObject({ number: 6, difficulty: 1 });
    expect(findLevel(game, 75)).toMatchObject({ number: 75, difficulty: 5 });
    for (const number of [0, -1, 1.5, 76, Number.NaN, Infinity]) expect(findLevel(game, number)).toBeUndefined();
    expect(isGameLevelUnlocked(game, progress, 76)).toBe(false);
    expect(isGameLevelUnlocked(game, progress, 1.5)).toBe(false);
  });

  it('opens only the first puzzle initially, without interpreting old random scores as puzzle completions', () => {
    const old = gameProgress(game.id, { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3 });
    expect(currentGameLevel(game, old)).toBe(1);
    expect(gameStars(game, old)).toBe(0);
    expect(isGameLevelUnlocked(game, old, 1)).toBe(true);
    expect(isGameLevelUnlocked(game, old, 2)).toBe(false);
  });

  it('accepts one star to advance, keeps all completed puzzles replayable and blocks skipped levels', () => {
    expect(currentGameLevel(game, progress)).toBe(7);
    expect(gameStars(game, progress)).toBe(6);
    expect(maxGameStars(game)).toBe(225);
    for (let level = 1; level <= 7; level++) expect(isGameLevelUnlocked(game, progress, level)).toBe(true);
    expect(isGameLevelUnlocked(game, progress, 8)).toBe(false);
    const gap: GameProgress = {
      ...progress,
      fixedLevels: Object.fromEntries(first.slice(1).map((level) => [level.id, 3])),
    };
    expect(currentGameLevel(game, gap)).toBe(1);
  });

  it('stops at the last puzzle when everything is completed', () => {
    const finished: GameProgress = {
      ...progress,
      fixedLevels: Object.fromEntries(PARKING_LEVELS.map((level) => [level.id, 3])),
    };
    expect(currentGameLevel(game, finished)).toBe(75);
    expect(gameStars(game, finished)).toBe(225);
    expect(
      starsForLevel(progress, {
        number: 7,
        difficulty: 1,
        fixed: { id: 'unknown', difficulty: 1, exercise: game.generator.generate(1, { next: () => 0 }) },
      }),
    ).toBe(0);
  });

  it('keeps the five-level star rules for random games', () => {
    const standard = createTestGame();
    const saved = gameProgress(standard.id, { 1: 3, 2: 1 });
    expect(levelsOf(standard)).toHaveLength(5);
    expect(currentGameLevel(standard, saved)).toBe(2);
    expect(gameStars(standard, saved)).toBe(4);
    expect(maxGameStars(standard)).toBe(15);
    expect(findLevel(standard, 6)).toBeUndefined();
    expect(isGameLevelUnlocked(standard, saved, 3)).toBe(false);
  });
});
