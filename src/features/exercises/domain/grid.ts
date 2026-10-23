import { pick, type RandomSource } from '@/shared/lib/random';

import type { Direction, Position } from './types';

export interface Grid {
  readonly cols: number;
  readonly rows: number;
  readonly obstacles: readonly Position[];
}

export const DIRECTIONS: readonly Direction[] = ['up', 'right', 'down', 'left'];

const OFFSETS: Record<Direction, Position> = {
  up: { col: 0, row: -1 },
  down: { col: 0, row: 1 },
  left: { col: -1, row: 0 },
  right: { col: 1, row: 0 },
};

export function step(position: Position, direction: Direction): Position {
  const offset = OFFSETS[direction];
  return { col: position.col + offset.col, row: position.row + offset.row };
}

export function samePosition(a: Position, b: Position): boolean {
  return a.col === b.col && a.row === b.row;
}

/** "2,3": a cell as a set or map key. */
export const cellKey = ({ col, row }: Position): string => `${col},${row}`;

/** Same cells, whatever their order (duplicates ignored). */
export function sameCells(a: readonly Position[], b: readonly Position[]): boolean {
  const keys = new Set(a.map(cellKey));
  const others = new Set(b.map(cellKey));
  return keys.size === others.size && [...others].every((key) => keys.has(key));
}

export function isInside(grid: Grid, position: Position): boolean {
  return position.col >= 0 && position.row >= 0 && position.col < grid.cols && position.row < grid.rows;
}

export function isObstacle(grid: Grid, position: Position): boolean {
  return grid.obstacles.some((obstacle) => samePosition(obstacle, position));
}

export function isWalkable(grid: Grid, position: Position): boolean {
  return isInside(grid, position) && !isObstacle(grid, position);
}

export type WalkResult =
  | { readonly status: 'completed'; readonly trail: readonly Position[]; readonly position: Position }
  /** The robot hit a wall or an obstacle; it stays on the last valid cell (`position`). */
  | {
      readonly status: 'crashed';
      readonly trail: readonly Position[];
      readonly position: Position;
      readonly failedMoveIndex: number;
    };

export function walk(grid: Grid, start: Position, moves: readonly Direction[]): WalkResult {
  const trail: Position[] = [start];
  let position = start;
  for (const [index, move] of moves.entries()) {
    const next = step(position, move);
    if (!isWalkable(grid, next)) {
      return { status: 'crashed', trail, position, failedMoveIndex: index };
    }
    position = next;
    trail.push(next);
  }
  return { status: 'completed', trail, position };
}

/** Breadth-first search; returns the moves of one shortest path or null when unreachable. */
const key = (position: Position) => `${position.col},${position.row}`;

export function shortestPath(grid: Grid, start: Position, target: Position): Direction[] | null {
  const visited = new Set<string>([key(start)]);
  const queue: { position: Position; moves: Direction[] }[] = [{ position: start, moves: [] }];

  for (let current = queue.shift(); current !== undefined; current = queue.shift()) {
    if (samePosition(current.position, target)) {
      return current.moves;
    }
    for (const direction of DIRECTIONS) {
      const next = step(current.position, direction);
      if (isWalkable(grid, next) && !visited.has(key(next))) {
        visited.add(key(next));
        queue.push({ position: next, moves: [...current.moves, direction] });
      }
    }
  }
  return null;
}

/** A connected figure of `count` cells grown from `start`, one neighbouring cell at a time, staying where `allowed`. */
export function growCells(
  random: RandomSource,
  start: Position,
  count: number,
  allowed: (cell: Position) => boolean,
): Position[] {
  const figure = [start];
  while (figure.length < count) {
    const taken = new Set(figure.map(cellKey));
    const frontier = figure
      .flatMap((cell) => DIRECTIONS.map((direction) => step(cell, direction)))
      .filter((cell) => allowed(cell) && !taken.has(cellKey(cell)));
    figure.push(pick(random, frontier));
  }
  return figure;
}
