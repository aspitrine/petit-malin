import { describe, expect, it } from 'vitest';

import {
  applyMove,
  cellsOf,
  distancesToExit,
  HERO_ID,
  isParkingSolution,
  isSolved,
  neighbours,
  slideRange,
  solveParking,
} from './parking';
import type { ParkingExercise, Vehicle } from './types';

const hero: Vehicle = { id: HERO_ID, axis: 'horizontal', length: 2, col: 0, row: 2 };
const blocker: Vehicle = { id: 'blocker', axis: 'vertical', length: 2, col: 3, row: 1 };
const car: Vehicle = { id: 'car', axis: 'horizontal', length: 2, col: 3, row: 4 };

/*
 *   0 1 2 3 4
 * 0 . . . . .
 * 1 . . . B .
 * 2 H H . B .   ← exit on the right of row 2
 * 3 . . . . .
 * 4 . . . C C
 */
const exercise: ParkingExercise = {
  kind: 'parking',
  instruction: '',
  size: 5,
  vehicles: [hero, blocker, car],
  minMoves: 2,
};

describe('parking board', () => {
  it('lists the cells of a vehicle', () => {
    expect(cellsOf(blocker)).toEqual([
      { col: 3, row: 1 },
      { col: 3, row: 2 },
    ]);
  });

  it('measures how far each vehicle can slide', () => {
    expect(slideRange(exercise, HERO_ID)).toEqual({ min: 0, max: 1 });
    expect(slideRange(exercise, 'blocker')).toEqual({ min: -1, max: 1 });
    expect(slideRange(exercise, 'car')).toEqual({ min: -3, max: 0 });
    expect(slideRange(exercise, 'nope')).toEqual({ min: 0, max: 0 });
  });

  it('applies legal moves only', () => {
    expect(applyMove(exercise, { vehicleId: 'blocker', delta: -1 })).toContainEqual({ ...blocker, row: 0 });
    expect(applyMove(exercise, { vehicleId: 'car', delta: -2 })).toContainEqual({ ...car, col: 1 });
    expect(applyMove(exercise, { vehicleId: 'blocker', delta: 2 })).toBeNull();
    expect(applyMove(exercise, { vehicleId: HERO_ID, delta: 3 })).toBeNull();
    expect(applyMove(exercise, { vehicleId: HERO_ID, delta: 0 })).toBeNull();
  });

  it('knows when the hero reaches the exit', () => {
    expect(isSolved(exercise)).toBe(false);
    expect(isSolved({ size: 5, vehicles: [{ ...hero, col: 3 }] })).toBe(true);
    expect(isSolved({ size: 5, vehicles: [blocker] })).toBe(false);
  });

  it('checks a sequence of moves', () => {
    const solution = [
      { vehicleId: 'blocker', delta: -1 },
      { vehicleId: HERO_ID, delta: 3 },
    ];
    expect(isParkingSolution(exercise, solution)).toBe(true);
    expect(isParkingSolution(exercise, [{ vehicleId: HERO_ID, delta: 3 }])).toBe(false);
    expect(isParkingSolution(exercise, [{ vehicleId: 'blocker', delta: -1 }])).toBe(false);
  });

  it('lists every one-move neighbour', () => {
    const moves = neighbours(exercise).map(({ move }) => move);
    expect(moves).toEqual([
      { vehicleId: HERO_ID, delta: 1 },
      { vehicleId: 'blocker', delta: -1 },
      { vehicleId: 'blocker', delta: 1 },
      { vehicleId: 'car', delta: -1 },
      { vehicleId: 'car', delta: -2 },
      { vehicleId: 'car', delta: -3 },
    ]);
  });
});

describe('solveParking', () => {
  it('finds a shortest solution', () => {
    const moves = solveParking(exercise);
    expect(moves).toEqual([
      { vehicleId: 'blocker', delta: -1 },
      { vehicleId: HERO_ID, delta: 3 },
    ]);
  });

  it('needs no move when the hero is already out', () => {
    expect(solveParking({ size: 5, vehicles: [{ ...hero, col: 3 }] })).toEqual([]);
  });

  it('reports unsolvable lots', () => {
    const wall: Vehicle = { id: 'wall', axis: 'vertical', length: 5, col: 4, row: 0 };
    expect(solveParking({ size: 5, vehicles: [hero, wall] })).toBeNull();
  });

  it('gives up beyond the search limit', () => {
    expect(solveParking(exercise, 1)).toBeNull();
  });
});

describe('distancesToExit', () => {
  it('rates every reachable position by its distance to the exit', () => {
    const positions = distancesToExit(exercise);
    expect(positions).not.toBeNull();
    const start = positions?.find(({ vehicles }) => JSON.stringify(vehicles) === JSON.stringify(exercise.vehicles));
    expect(start?.distance).toBe(2);
    expect(positions?.some(({ distance }) => distance === 0)).toBe(true);
  });

  it('gives up on components larger than the limit', () => {
    expect(distancesToExit(exercise, 2)).toBeNull();
  });

  it('leaves out positions from which the hero can never leave', () => {
    const wall: Vehicle = { id: 'wall', axis: 'vertical', length: 5, col: 4, row: 0 };
    expect(distancesToExit({ size: 5, vehicles: [hero, wall] })).toEqual([]);
  });
});
