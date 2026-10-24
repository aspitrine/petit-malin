import { at } from '@/shared/lib/collections';

import type { BridgeEdge, BridgeExercise, BridgeMove, Position } from '../types';

/**
 * "River crossing": planks lie between stumps. The beaver walks along them, picks up a plank touching its stump
 * (one at a time) and lays it from its stump to another stump exactly as far away.
 */
export interface BridgeState {
  readonly position: number;
  readonly bridges: readonly BridgeEdge[];
  /** Length of the plank in the beaver's paws, or null when they are empty. */
  readonly carried: number | null;
}

export const initialBridgeState = (exercise: BridgeExercise): BridgeState => ({
  position: exercise.start,
  bridges: exercise.planks,
  carried: null,
});

const between = (value: number, a: number, b: number) => value > Math.min(a, b) && value < Math.max(a, b);

/** Length of a straight plank between two stumps, or 0 when no plank fits (diagonal, or a stump in the way). */
export function bridgeLength(exercise: BridgeExercise, edge: BridgeEdge): number {
  const from = exercise.islands[edge.from];
  const to = exercise.islands[edge.to];
  if (!from || !to || edge.from === edge.to || (from.col !== to.col && from.row !== to.row)) return 0;
  const blocked = exercise.islands.some(
    (island) =>
      (from.row === to.row && island.row === from.row && between(island.col, from.col, to.col)) ||
      (from.col === to.col && island.col === from.col && between(island.row, from.row, to.row)),
  );
  return blocked ? 0 : Math.abs(from.col - to.col) + Math.abs(from.row - to.row);
}

export function sameBridge(a: BridgeEdge, b: BridgeEdge): boolean {
  return (a.from === b.from && a.to === b.to) || (a.from === b.to && a.to === b.from);
}

const ends = (exercise: BridgeExercise, edge: BridgeEdge): readonly [Position, Position] => [
  at(exercise.islands, edge.from),
  at(exercise.islands, edge.to),
];

const crossing = (horizontal: readonly [Position, Position], vertical: readonly [Position, Position]) =>
  horizontal[0].row === horizontal[1].row &&
  vertical[0].col === vertical[1].col &&
  between(vertical[0].col, horizontal[0].col, horizontal[1].col) &&
  between(horizontal[0].row, vertical[0].row, vertical[1].row);

/** A horizontal and a vertical plank crossing each other above the water. */
export function crosses(exercise: BridgeExercise, a: BridgeEdge, b: BridgeEdge): boolean {
  const first = ends(exercise, a);
  const second = ends(exercise, b);
  return crossing(first, second) || crossing(second, first);
}

/** Where the beaver may lay the plank it carries, from its stump. */
export function placements(exercise: BridgeExercise, state: BridgeState): BridgeEdge[] {
  return exercise.islands.flatMap((_island, to): BridgeEdge[] => {
    const move: BridgeMove = { action: 'place', from: state.position, to };
    return applyBridgeMove(exercise, state, move) ? [{ from: state.position, to }] : [];
  });
}

export function applyBridgeMove(exercise: BridgeExercise, state: BridgeState, move: BridgeMove): BridgeState | null {
  const length = bridgeLength(exercise, move);
  if (move.from !== state.position || length === 0) return null;
  const existing = state.bridges.some((bridge) => sameBridge(bridge, move));
  switch (move.action) {
    case 'walk':
      return existing ? { ...state, position: move.to } : null;
    case 'take':
      return existing && state.carried === null
        ? { ...state, bridges: state.bridges.filter((bridge) => !sameBridge(bridge, move)), carried: length }
        : null;
    case 'place':
      return !existing && state.carried === length && !state.bridges.some((bridge) => crosses(exercise, bridge, move))
        ? { ...state, bridges: [...state.bridges, { from: move.from, to: move.to }], carried: null }
        : null;
  }
}

export function replayBridges(exercise: BridgeExercise, moves: readonly BridgeMove[]): BridgeState | null {
  let state = initialBridgeState(exercise);
  for (const move of moves) {
    const next = applyBridgeMove(exercise, state, move);
    if (!next) return null;
    state = next;
  }
  return state;
}

export function isBridgeSolution(exercise: BridgeExercise, moves: readonly BridgeMove[]): boolean {
  return moves.length > 0 && replayBridges(exercise, moves)?.position === exercise.target;
}

/** The stumps visited, one plank at a time, to walk from the beaver's stump to `to`; null when unreachable. */
export function walkPath(state: BridgeState, to: number): number[] | null {
  const previous = new Map<number, number>([[state.position, state.position]]);
  const queue = [state.position];
  for (let index = 0; index < queue.length; index++) {
    const island = at(queue, index);
    if (island === to) {
      const path = [to];
      while (at(path, 0) !== state.position) path.unshift(previous.get(at(path, 0)) ?? state.position);
      return path.slice(1);
    }
    for (const bridge of state.bridges) {
      const next = bridge.from === island ? bridge.to : bridge.to === island ? bridge.from : null;
      if (next !== null && !previous.has(next)) {
        previous.set(next, island);
        queue.push(next);
      }
    }
  }
  return null;
}

function stateKey(state: BridgeState): string {
  return `${state.position}|${state.carried ?? '-'}|${state.bridges
    .map(({ from, to }) => `${Math.min(from, to)}-${Math.max(from, to)}`)
    .sort()
    .join(',')}`;
}

const ACTIONS: readonly BridgeMove['action'][] = ['walk', 'take', 'place'];

/** Breadth-first search over the beaver, the planks on the river and the plank it carries. */
export function solveBridges(exercise: BridgeExercise, limit = 20_000): BridgeMove[] | null {
  const start = initialBridgeState(exercise);
  const queue: { state: BridgeState; moves: BridgeMove[] }[] = [{ state: start, moves: [] }];
  const visited = new Set([stateKey(start)]);
  for (let index = 0; index < queue.length && index < limit; index++) {
    const { state, moves } = at(queue, index);
    if (state.position === exercise.target) return moves;
    for (let to = 0; to < exercise.islands.length; to++) {
      for (const action of ACTIONS) {
        const move: BridgeMove = { action, from: state.position, to };
        const next = applyBridgeMove(exercise, state, move);
        if (!next) continue;
        const key = stateKey(next);
        if (visited.has(key)) continue;
        visited.add(key);
        queue.push({ state: next, moves: [...moves, move] });
      }
    }
  }
  return null;
}
