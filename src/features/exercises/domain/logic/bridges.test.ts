import { describe, expect, it } from 'vitest';

import { defined } from '@/shared/test/assert';

import type { BridgeExercise, BridgeMove } from '../types';
import {
  applyBridgeMove,
  bridgeLength,
  crosses,
  initialBridgeState,
  isBridgeSolution,
  placements,
  replayBridges,
  sameBridge,
  solveBridges,
  walkPath,
} from './bridges';

/** Three stumps in a row, one plank between the first two. */
const exercise: BridgeExercise = {
  kind: 'bridge',
  instruction: '',
  islands: [
    { col: 0, row: 0 },
    { col: 1, row: 0 },
    { col: 2, row: 0 },
  ],
  start: 0,
  target: 2,
  planks: [{ from: 0, to: 1 }],
};
const moves: readonly BridgeMove[] = [
  { action: 'walk', from: 0, to: 1 },
  { action: 'take', from: 1, to: 0 },
  { action: 'place', from: 1, to: 2 },
  { action: 'walk', from: 1, to: 2 },
];

/** A plus sign: a vertical plank 1-3 and a horizontal gap 0-2 crossing it. */
const cross: BridgeExercise = {
  ...exercise,
  islands: [
    { col: 0, row: 1 },
    { col: 1, row: 0 },
    { col: 2, row: 1 },
    { col: 1, row: 2 },
  ],
  planks: [{ from: 1, to: 3 }],
};

describe('river crossing', () => {
  it('moves a plank from behind the beaver to in front of it', () => {
    const carrying = defined(replayBridges(exercise, moves.slice(0, 2)));
    expect(carrying).toEqual({ position: 1, bridges: [], carried: 1 });
    expect(placements(exercise, carrying)).toEqual([
      { from: 1, to: 0 },
      { from: 1, to: 2 },
    ]);
    expect(replayBridges(exercise, moves)).toEqual({ position: 2, bridges: [{ from: 1, to: 2 }], carried: null });
    expect(isBridgeSolution(exercise, moves)).toBe(true);
    expect(isBridgeSolution(exercise, [])).toBe(false);
  });
  it('carries one plank at a time, of the right length, and only from its own stump', () => {
    const start = initialBridgeState(exercise);
    expect(applyBridgeMove(exercise, start, { action: 'walk', from: 1, to: 2 })).toBeNull();
    expect(applyBridgeMove(exercise, start, { action: 'walk', from: 0, to: 2 })).toBeNull();
    expect(applyBridgeMove(exercise, start, { action: 'place', from: 0, to: 1 })).toBeNull();
    const twoPlanks = { ...exercise, planks: [...exercise.planks, { from: 1, to: 2 }] };
    const holding = defined(replayBridges(twoPlanks, [{ action: 'take', from: 0, to: 1 }]));
    expect(applyBridgeMove(twoPlanks, holding, { action: 'take', from: 0, to: 1 })).toBeNull();
    expect(replayBridges(exercise, [{ action: 'take', from: 0, to: 2 }])).toBeNull();
  });
  it('never lays a plank across another one', () => {
    expect(crosses(cross, { from: 1, to: 3 }, { from: 0, to: 2 })).toBe(true);
    expect(crosses(cross, { from: 0, to: 2 }, { from: 1, to: 3 })).toBe(true);
    expect(crosses(cross, { from: 1, to: 3 }, { from: 1, to: 3 })).toBe(false);
    const carrying = { position: 0, bridges: cross.planks, carried: 2 };
    expect(bridgeLength(cross, { from: 0, to: 2 })).toBe(2);
    expect(placements(cross, carrying)).toEqual([]);
    expect(placements(cross, { ...carrying, bridges: [] })).toEqual([{ from: 0, to: 2 }]);
  });
  it('only spans straight gaps without a stump in the way', () => {
    expect(bridgeLength(exercise, { from: 0, to: 2 })).toBe(0);
    expect(bridgeLength(exercise, { from: 0, to: 0 })).toBe(0);
    expect(bridgeLength(exercise, { from: -1, to: 1 })).toBe(0);
    expect(bridgeLength(cross, { from: 0, to: 1 })).toBe(0);
    expect(bridgeLength(cross, { from: 1, to: 3 })).toBe(2);
    expect(sameBridge({ from: 0, to: 1 }, { from: 1, to: 0 })).toBe(true);
    expect(sameBridge({ from: 0, to: 1 }, { from: 1, to: 2 })).toBe(false);
  });
  it('finds the path along the planks', () => {
    const state = { ...initialBridgeState(exercise), bridges: [...exercise.planks, { from: 1, to: 2 }] };
    expect(walkPath(state, 2)).toEqual([1, 2]);
    expect(walkPath(state, 0)).toEqual([]);
    expect(walkPath(initialBridgeState(exercise), 2)).toBeNull();
  });
  it('finds a shortest solution, or reports an impossible river', () => {
    expect(solveBridges(exercise)).toEqual(moves);
    expect(solveBridges({ ...exercise, planks: [] })).toBeNull();
    expect(solveBridges({ ...exercise, target: 0 })).toEqual([]);
    expect(solveBridges(exercise, 1)).toBeNull();
  });
});
