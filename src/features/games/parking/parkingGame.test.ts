import { describe, expect, it } from 'vitest';

import { GameCatalog } from '@/features/catalog/application/GameCatalog';
import { cellsOf, HERO_ID, isParkingSolution, isSolved, solveParking } from '@/features/exercises/domain/parking';
import { DIFFICULTIES, type Difficulty, type ParkingExercise } from '@/features/exercises/domain/types';
import { DEFAULT_SESSION_OPTIONS, GameSessionService } from '@/features/session/application/GameSessionService';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';

import { DEFAULT_GAMES } from '..';
import { parkingGenerator, PARKING_LEVELS } from './parkingGame';
import { PARKING_PUZZLES } from './parkingPuzzles';

const RANGES: Record<Difficulty, readonly [number, number]> = {
  1: [3, 5],
  2: [6, 8],
  3: [9, 12],
  4: [13, 17],
  5: [18, 24],
};

function puzzlesAt(level: Difficulty) {
  const [min, max] = RANGES[level];
  return PARKING_PUZZLES.filter((puzzle) => puzzle.minMoves >= min && puzzle.minMoves <= max);
}

function boardOf(exercise: ParkingExercise): string {
  const cells = Array.from({ length: exercise.size * exercise.size }, () => 'o');
  for (const vehicle of exercise.vehicles) {
    for (const { col, row } of cellsOf(vehicle)) {
      cells[row * exercise.size + col] = vehicle.id === HERO_ID ? 'A' : vehicle.id;
    }
  }
  return cells.join('');
}

describe('parkingGenerator', () => {
  it('reproduces the published grid exactly', () => {
    const exercise = parkingGenerator.generate(1, { next: () => 0 });
    expect(exercise.size).toBe(6);
    expect(boardOf(exercise)).toBe('oBBBoooooDooAAoDooooooooooCCoooooooo');
    expect(exercise.minMoves).toBe(3);
  });

  it('gives every published board to one level, with enough variety for a session', () => {
    const boards = DIFFICULTIES.flatMap((level) => puzzlesAt(level).map((puzzle) => puzzle.board));
    expect(boards).toHaveLength(75);
    expect(new Set(boards).size).toBe(PARKING_PUZZLES.length);
    for (const level of DIFFICULTIES) {
      expect(puzzlesAt(level)).toHaveLength(15);
      expect(puzzlesAt(level).length).toBeGreaterThan(DEFAULT_SESSION_OPTIONS.roundsPerSession);
    }
  });

  it.each(DIFFICULTIES)('verifies every published puzzle at level %i', (level) => {
    const puzzles = puzzlesAt(level);
    for (const [index, puzzle] of puzzles.entries()) {
      const exercise = parkingGenerator.generate(level, { next: () => (index + 0.5) / puzzles.length });
      const solution = defined(solveParking(exercise));
      const cells = exercise.vehicles.flatMap(cellsOf);
      const keys = cells.map(({ col, row }) => col + row * 6);
      expect(exercise.size).toBe(6);
      expect(boardOf(exercise)).toBe(puzzle.board);
      expect(exercise.subject).toBe(puzzle.board);
      expect(puzzle.board).toMatch(/^[A-Zo]{36}$/);
      expect(exercise.vehicles.find((vehicle) => vehicle.id === HERO_ID)).toMatchObject({
        axis: 'horizontal',
        length: 2,
        row: 2,
      });
      expect(exercise.vehicles.every(({ length }) => length === 2 || length === 3)).toBe(true);
      expect(cells.every(({ col, row }) => col >= 0 && col < 6 && row >= 0 && row < 6)).toBe(true);
      expect(new Set(keys).size).toBe(keys.length);
      expect(isSolved(exercise)).toBe(false);
      expect(exercise.minMoves).toBe(puzzle.minMoves);
      expect(solution).toHaveLength(puzzle.minMoves);
      expect(isParkingSolution(exercise, solution)).toBe(true);
      // A decorative or permanently stuck blocker must not slip into the collection.
      for (const blocker of exercise.vehicles.filter(({ id }) => id !== HERO_ID)) {
        const withoutBlocker = { size: 6, vehicles: exercise.vehicles.filter(({ id }) => id !== blocker.id) };
        expect(defined(solveParking(withoutBlocker, 100_000)).length).toBeLessThan(puzzle.minMoves);
      }
    }
  });

  it.each(DIFFICULTIES)('never falls back below the requested difficulty (level %i)', (level) => {
    const [min, max] = RANGES[level];
    for (let seed = 0; seed < 100; seed++) {
      const exercise = parkingGenerator.generate(level, createSeededRandom(seed));
      expect(exercise.minMoves).toBeGreaterThanOrEqual(min);
      expect(exercise.minMoves).toBeLessThanOrEqual(max);
    }
  });

  it('plays every fixed level as one puzzle, identical across sessions and random sources', () => {
    const session = new GameSessionService(new GameCatalog(DEFAULT_GAMES), createSeededRandom(42));
    const other = new GameSessionService(new GameCatalog(DEFAULT_GAMES), createSeededRandom(789));
    expect(PARKING_LEVELS).toHaveLength(75);
    let previousMoves = 0;
    for (const [index, fixed] of PARKING_LEVELS.entries()) {
      let state = session.start('parking', index + 1);
      expect(state.exercise).toEqual(other.start('parking', index + 1).exercise);
      expect(state.exercise).toEqual(session.start('parking', index + 1).exercise);
      expect(state.totalRounds).toBe(1);
      if (state.exercise.kind !== 'parking') throw new Error('Expected a parking exercise');
      expect(state.exercise.minMoves).toBeGreaterThanOrEqual(previousMoves);
      previousMoves = state.exercise.minMoves;
      expect(boardOf(state.exercise)).toBe(fixed.id);
      state = session.submit(state, { kind: 'parking', moves: defined(solveParking(state.exercise)) });
      state = session.next(state);
      expect(state.status).toBe('finished');
      expect(session.summarize(state)).toMatchObject({
        fixedLevel: { id: fixed.id, next: index === 74 ? null : index + 2 },
        rounds: [{ correct: true, attempts: 1 }],
      });
    }
  });
});
