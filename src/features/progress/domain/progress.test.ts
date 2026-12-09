import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { gameProgress } from '@/test/progress';

import {
  applySession,
  computeStars,
  currentLevel,
  earnedStars,
  initialProgress,
  isUnlocked,
  MAX_STARS_PER_GAME,
  progressFor,
  totalStars,
  UNLOCK_STARS,
  unlockedBy,
  type RoundResult,
  type SessionSummary,
} from './progress';

const rounds = (firstTry: number, later: number, failed: number): RoundResult[] => [
  ...Array.from({ length: firstTry }, () => ({ correct: true, attempts: 1 })),
  ...Array.from({ length: later }, () => ({ correct: true, attempts: 2 })),
  ...Array.from({ length: failed }, () => ({ correct: false, attempts: 2 })),
];

describe('computeStars', () => {
  it('gives no star without any round', () => {
    expect(computeStars([])).toBe(0);
  });

  it.each([
    [rounds(5, 0, 0), 3],
    [rounds(9, 1, 0), 3],
    [rounds(4, 1, 0), 2],
    [rounds(3, 0, 2), 2],
    [rounds(2, 3, 0), 1],
    [rounds(0, 0, 5), 1],
  ])('rounds %# → %i stars', (input, expected) => {
    expect(computeStars(input)).toBe(expected);
  });
});

describe('levels', () => {
  it('opens level 1 only for a new game', () => {
    const progress = initialProgress('x');
    expect(DIFFICULTIES.filter((level) => isUnlocked(progress, level))).toEqual([1]);
    expect(currentLevel(progress)).toBe(1);
  });

  it(`opens the next level with ${UNLOCK_STARS} stars or more`, () => {
    expect(isUnlocked(gameProgress('x', { 1: 1 }), 2)).toBe(false);
    expect(isUnlocked(gameProgress('x', { 1: 2 }), 2)).toBe(true);
    expect(currentLevel(gameProgress('x', { 1: 3, 2: 2, 3: 1 }))).toBe(3);
    expect(currentLevel(gameProgress('x', { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3 }))).toBe(5);
  });

  it('counts the stars of every level', () => {
    expect(earnedStars(gameProgress('x', { 1: 3, 2: 2, 5: 1 }))).toBe(6);
    expect(MAX_STARS_PER_GAME).toBe(15);
  });

  it('reports the level a session opens', () => {
    const before = gameProgress('x', { 1: 1 });
    expect(unlockedBy(before, gameProgress('x', { 1: 2 }), 1)).toBe(2);
    expect(unlockedBy(gameProgress('x', { 1: 2 }), gameProgress('x', { 1: 3 }), 1)).toBeNull();
    expect(unlockedBy(before, before, 1)).toBeNull();
    expect(unlockedBy(before, gameProgress('x', { 5: 3 }), 5)).toBeNull();
  });
});

describe('progress snapshot', () => {
  it('tracks fixed puzzles by identity and keeps their best result separate from old difficulty scores', () => {
    const summary: SessionSummary = {
      gameId: 'x',
      difficulty: 1,
      fixedLevel: { id: 'board-6', next: 7 },
      rounds: rounds(1, 0, 0),
    };
    const original = { x: gameProgress('x', { 1: 2 }) };
    const first = applySession(original, summary);
    const replay = applySession(first, { ...summary, rounds: rounds(0, 1, 0) });
    expect(replay['x']).toEqual({ ...gameProgress('x', { 1: 2 }, 3), fixedLevels: { 'board-6': 3 } });
    expect(original.x).toEqual(gameProgress('x', { 1: 2 }));
    expect(totalStars(replay)).toBe(3);
    const failed = applySession({}, { ...summary, rounds: rounds(0, 0, 1) });
    expect(failed['x']?.fixedLevels?.['board-6']).toBe(0);
    const empty = applySession({}, { ...summary, rounds: [] });
    expect(empty['x']?.fixedLevels?.['board-6']).toBe(0);
  });

  it('defaults to no star on any level', () => {
    expect(initialProgress('x')).toEqual(gameProgress('x', {}, 0));
    expect(progressFor({}, 'x')).toEqual(initialProgress('x'));
  });

  it('records the stars of the played level without mutating the previous snapshot', () => {
    const before = {};
    const after = applySession(before, { gameId: 'x', difficulty: 1, rounds: rounds(5, 0, 0) });
    expect(before).toEqual({});
    expect(after['x']).toEqual(gameProgress('x', { 1: 3 }));
  });

  it('keeps the best score of each level and counts plays', () => {
    const first = applySession({}, { gameId: 'x', difficulty: 2, rounds: rounds(5, 0, 0) });
    const second = applySession(first, { gameId: 'x', difficulty: 2, rounds: rounds(0, 0, 5) });
    const third = applySession(second, { gameId: 'x', difficulty: 3, rounds: rounds(4, 1, 0) });
    expect(third['x']).toEqual(gameProgress('x', { 2: 3, 3: 2 }, 3));
  });

  it('leaves other games untouched', () => {
    const other = gameProgress('y', { 3: 2 }, 4);
    expect(applySession({ y: other }, { gameId: 'x', difficulty: 1, rounds: rounds(1, 0, 0) })['y']).toBe(other);
  });

  it('sums the stars of every game', () => {
    expect(totalStars({})).toBe(0);
    expect(totalStars({ a: gameProgress('a', { 1: 3, 2: 1 }), b: gameProgress('b', { 1: 2 }) })).toBe(6);
  });
});
