import type { ParkingExercise, ParkingMove, Vehicle } from './types';

/**
 * Rush Hour rules: vehicles slide along their axis on a square board, one vehicle per move
 * (any distance while the way is clear). The hero car is horizontal and leaves through the
 * gap in the right-hand wall of its row.
 */
export const HERO_ID = 'hero';

export type ParkingBoard = Pick<ParkingExercise, 'size' | 'vehicles'>;

/** Board cells covered by a vehicle. */
export function cellsOf(vehicle: Vehicle): { col: number; row: number }[] {
  return Array.from({ length: vehicle.length }, (_, index) =>
    vehicle.axis === 'horizontal'
      ? { col: vehicle.col + index, row: vehicle.row }
      : { col: vehicle.col, row: vehicle.row + index },
  );
}

/** Index of the vehicle on each cell (row by row), or -1 when the cell is free. */
function occupancy(size: number, vehicles: readonly Vehicle[]): number[] {
  const cells = Array.from({ length: size * size }, () => -1);
  vehicles.forEach((vehicle, index) => {
    for (const { col, row } of cellsOf(vehicle)) cells[row * size + col] = index;
  });
  return cells;
}

/** How far a vehicle can slide backwards (negative) and forwards (positive) from where it stands. */
export function slideRange(board: ParkingBoard, vehicleId: string): { min: number; max: number } {
  const index = board.vehicles.findIndex((vehicle) => vehicle.id === vehicleId);
  const vehicle = board.vehicles[index];
  if (!vehicle) return { min: 0, max: 0 };
  const cells = occupancy(board.size, board.vehicles);
  const horizontal = vehicle.axis === 'horizontal';
  const start = horizontal ? vehicle.col : vehicle.row;
  const free = (offset: number) => {
    const col = horizontal ? offset : vehicle.col;
    const row = horizontal ? vehicle.row : offset;
    return offset >= 0 && offset < board.size && cells[row * board.size + col] === -1;
  };
  let min = 0;
  while (free(start + min - 1)) min--;
  let max = 0;
  while (free(start + vehicle.length + max)) max++;
  return { min, max };
}

/** The vehicles after a move, or null when the move is not allowed. */
export function applyMove(board: ParkingBoard, move: ParkingMove): Vehicle[] | null {
  const { min, max } = slideRange(board, move.vehicleId);
  if (move.delta === 0 || move.delta < min || move.delta > max) return null;
  return board.vehicles.map((vehicle) =>
    vehicle.id !== move.vehicleId
      ? vehicle
      : vehicle.axis === 'horizontal'
        ? { ...vehicle, col: vehicle.col + move.delta }
        : { ...vehicle, row: vehicle.row + move.delta },
  );
}

/** The hero touches the exit: nothing is left between it and the gap. */
export function isSolved(board: ParkingBoard): boolean {
  const hero = board.vehicles.find((vehicle) => vehicle.id === HERO_ID);
  return hero !== undefined && hero.col + hero.length === board.size;
}

/** Replays the child's moves: every move must be legal and the hero must end at the exit. */
export function isParkingSolution(exercise: ParkingExercise, moves: readonly ParkingMove[]): boolean {
  let vehicles: readonly Vehicle[] | null = exercise.vehicles;
  for (const move of moves) {
    vehicles = applyMove({ size: exercise.size, vehicles }, move);
    if (!vehicles) return false;
  }
  return isSolved({ size: exercise.size, vehicles });
}

/**
 * Search core: vehicles never change axis, length or line, so a position is just one offset per
 * vehicle (its column if horizontal, its row if vertical). Occupancy is built once per position.
 */
interface Track {
  readonly horizontal: boolean;
  readonly length: number;
  /** Row of a horizontal vehicle, column of a vertical one. */
  readonly line: number;
}

const tracksOf = (vehicles: readonly Vehicle[]): Track[] =>
  vehicles.map((vehicle) => ({
    horizontal: vehicle.axis === 'horizontal',
    length: vehicle.length,
    line: vehicle.axis === 'horizontal' ? vehicle.row : vehicle.col,
  }));

const offsetsOf = (vehicles: readonly Vehicle[]): number[] =>
  vehicles.map((vehicle) => (vehicle.axis === 'horizontal' ? vehicle.col : vehicle.row));

const vehiclesAt = (vehicles: readonly Vehicle[], offsets: readonly number[]): Vehicle[] =>
  vehicles.map((vehicle, index) => {
    const offset = offsets[index] ?? 0;
    return vehicle.axis === 'horizontal' ? { ...vehicle, col: offset } : { ...vehicle, row: offset };
  });

function nextOffsets(size: number, tracks: readonly Track[], offsets: readonly number[]): number[][] {
  const taken = new Uint8Array(size * size);
  const cell = (track: Track, along: number) =>
    track.horizontal ? track.line * size + along : along * size + track.line;
  tracks.forEach((track, index) => {
    const start = offsets[index] ?? 0;
    for (let step = 0; step < track.length; step++) taken[cell(track, start + step)] = 1;
  });
  const result: number[][] = [];
  tracks.forEach((track, index) => {
    const start = offsets[index] ?? 0;
    for (let along = start - 1; along >= 0 && taken[cell(track, along)] === 0; along--) {
      result.push(offsets.map((offset, other) => (other === index ? along : offset)));
    }
    for (let end = start + track.length; end < size && taken[cell(track, end)] === 0; end++) {
      result.push(offsets.map((offset, other) => (other === index ? end - track.length + 1 : offset)));
    }
  });
  return result;
}

const solvedAt = (size: number, heroIndex: number, offsets: readonly number[], tracks: readonly Track[]) =>
  (offsets[heroIndex] ?? 0) + (tracks[heroIndex]?.length ?? 0) === size;

/** Every position reachable in one move, with the move that leads there. */
export function neighbours(board: ParkingBoard): { move: ParkingMove; vehicles: Vehicle[] }[] {
  const offsets = offsetsOf(board.vehicles);
  return nextOffsets(board.size, tracksOf(board.vehicles), offsets).map((next) => {
    const index = next.findIndex((offset, i) => offset !== offsets[i]);
    const vehicle = board.vehicles[index];
    return {
      move: { vehicleId: vehicle?.id ?? '', delta: (next[index] ?? 0) - (offsets[index] ?? 0) },
      vehicles: vehiclesAt(board.vehicles, next),
    };
  });
}

/**
 * Breadth-first search over board positions: one shortest solution, or null when the hero cannot get out
 * (or the search would explore more than `limit` positions).
 */
export function solveParking(board: ParkingBoard, limit = 50_000): ParkingMove[] | null {
  const tracks = tracksOf(board.vehicles);
  const heroIndex = board.vehicles.findIndex((vehicle) => vehicle.id === HERO_ID);
  const start = offsetsOf(board.vehicles);
  const parents = new Map<string, { from: string; offsets: number[] } | null>([[start.join(), null]]);
  const queue = [start];
  for (let head = 0; head < queue.length && parents.size <= limit; head++) {
    const offsets = queue[head];
    if (!offsets) break;
    if (solvedAt(board.size, heroIndex, offsets, tracks)) return movesTo(board.vehicles, parents, offsets);
    for (const next of nextOffsets(board.size, tracks, offsets)) {
      const key = next.join();
      if (parents.has(key)) continue;
      parents.set(key, { from: offsets.join(), offsets });
      queue.push(next);
    }
  }
  return null;
}

function movesTo(
  vehicles: readonly Vehicle[],
  parents: ReadonlyMap<string, { from: string; offsets: number[] } | null>,
  end: number[],
): ParkingMove[] {
  const moves: ParkingMove[] = [];
  let current = end;
  for (let parent = parents.get(current.join()); parent; parent = parents.get(parent.from)) {
    const previous = parent.offsets;
    const index = current.findIndex((offset, i) => offset !== previous[i]);
    moves.unshift({ vehicleId: vehicles[index]?.id ?? '', delta: (current[index] ?? 0) - (previous[index] ?? 0) });
    current = previous;
  }
  return moves;
}

/**
 * Explores every position reachable from `board` and returns each one with its distance to the
 * nearest solved position (moves are reversible, so this is a multi-source search from the solved ones).
 * Returns null when the component is larger than `limit`.
 */
export function distancesToExit(
  board: ParkingBoard,
  limit = 20_000,
): { vehicles: Vehicle[]; distance: number }[] | null {
  const tracks = tracksOf(board.vehicles);
  const heroIndex = board.vehicles.findIndex((vehicle) => vehicle.id === HERO_ID);
  const start = offsetsOf(board.vehicles);
  const index = new Map<string, number>([[start.join(), 0]]);
  const states = [start];
  const edges: number[][] = [];
  for (let head = 0; head < states.length; head++) {
    const offsets = states[head];
    if (!offsets) break;
    const links: number[] = [];
    for (const next of nextOffsets(board.size, tracks, offsets)) {
      const key = next.join();
      let id = index.get(key);
      if (id === undefined) {
        if (states.length >= limit) return null;
        id = states.length;
        index.set(key, id);
        states.push(next);
      }
      links.push(id);
    }
    edges.push(links);
  }

  const distance = Array.from({ length: states.length }, () => -1);
  const frontier: number[] = [];
  states.forEach((offsets, id) => {
    if (solvedAt(board.size, heroIndex, offsets, tracks)) {
      distance[id] = 0;
      frontier.push(id);
    }
  });
  for (let head = 0; head < frontier.length; head++) {
    const id = frontier[head] ?? 0;
    for (const neighbour of edges[id] ?? []) {
      if (distance[neighbour] !== -1) continue;
      distance[neighbour] = (distance[id] ?? 0) + 1;
      frontier.push(neighbour);
    }
  }
  return states.flatMap((offsets, id) => {
    const value = distance[id] ?? -1;
    return value < 0 ? [] : [{ vehicles: vehiclesAt(board.vehicles, offsets), distance: value }];
  });
}
