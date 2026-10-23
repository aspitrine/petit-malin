import { describe, expect, it } from 'vitest';

import { defined } from '@/shared/test/assert';

import {
  cellKey,
  isInside,
  isObstacle,
  isWalkable,
  sameCells,
  samePosition,
  shortestPath,
  step,
  walk,
  type Grid,
} from './grid';
import type { Direction, Position } from './types';

const open: Grid = { cols: 3, rows: 3, obstacles: [] };
const blocked: Grid = {
  cols: 3,
  rows: 3,
  obstacles: [
    { col: 1, row: 0 },
    { col: 1, row: 1 },
  ],
};

describe('step', () => {
  const cases: readonly (readonly [Direction, Position])[] = [
    ['up', { col: 1, row: 0 }],
    ['down', { col: 1, row: 2 }],
    ['left', { col: 0, row: 1 }],
    ['right', { col: 2, row: 1 }],
  ];
  it.each(cases)('moves %s', (direction, expected) => {
    expect(step({ col: 1, row: 1 }, direction)).toEqual(expected);
  });
});

describe('position helpers', () => {
  it('compares positions by value', () => {
    expect(samePosition({ col: 1, row: 2 }, { col: 1, row: 2 })).toBe(true);
    expect(samePosition({ col: 1, row: 2 }, { col: 2, row: 1 })).toBe(false);
  });

  it('keys cells and compares sets of cells', () => {
    expect(cellKey({ col: 2, row: 3 })).toBe('2,3');
    const cells = [
      { col: 0, row: 1 },
      { col: 2, row: 0 },
    ];
    expect(
      sameCells(cells, [
        { col: 2, row: 0 },
        { col: 0, row: 1 },
        { col: 2, row: 0 },
      ]),
    ).toBe(true);
    expect(sameCells(cells, [{ col: 0, row: 1 }])).toBe(false);
    expect(
      sameCells(cells, [
        { col: 0, row: 1 },
        { col: 2, row: 1 },
      ]),
    ).toBe(false);
  });

  it('detects cells outside the grid', () => {
    expect(isInside(open, { col: 0, row: 0 })).toBe(true);
    expect(isInside(open, { col: 2, row: 2 })).toBe(true);
    expect(isInside(open, { col: -1, row: 0 })).toBe(false);
    expect(isInside(open, { col: 0, row: -1 })).toBe(false);
    expect(isInside(open, { col: 3, row: 0 })).toBe(false);
    expect(isInside(open, { col: 0, row: 3 })).toBe(false);
  });

  it('detects obstacles and walkable cells', () => {
    expect(isObstacle(blocked, { col: 1, row: 0 })).toBe(true);
    expect(isObstacle(blocked, { col: 0, row: 0 })).toBe(false);
    expect(isWalkable(blocked, { col: 1, row: 1 })).toBe(false);
    expect(isWalkable(blocked, { col: 5, row: 5 })).toBe(false);
    expect(isWalkable(blocked, { col: 2, row: 2 })).toBe(true);
  });
});

describe('walk', () => {
  it('records the whole trail when every move is valid', () => {
    expect(walk(open, { col: 0, row: 0 }, ['right', 'down'])).toEqual({
      status: 'completed',
      trail: [
        { col: 0, row: 0 },
        { col: 1, row: 0 },
        { col: 1, row: 1 },
      ],
      position: { col: 1, row: 1 },
    });
  });

  it('stays in place with no moves', () => {
    expect(walk(open, { col: 2, row: 2 }, [])).toEqual({
      status: 'completed',
      trail: [{ col: 2, row: 2 }],
      position: { col: 2, row: 2 },
    });
  });

  it('crashes against the border', () => {
    expect(walk(open, { col: 0, row: 0 }, ['down', 'left'])).toEqual({
      status: 'crashed',
      trail: [
        { col: 0, row: 0 },
        { col: 0, row: 1 },
      ],
      position: { col: 0, row: 1 },
      failedMoveIndex: 1,
    });
  });

  it('crashes against an obstacle', () => {
    const result = walk(blocked, { col: 0, row: 0 }, ['right']);
    expect(result).toMatchObject({ status: 'crashed', failedMoveIndex: 0, position: { col: 0, row: 0 } });
  });
});

describe('shortestPath', () => {
  it('returns no move when already on target', () => {
    expect(shortestPath(open, { col: 1, row: 1 }, { col: 1, row: 1 })).toEqual([]);
  });

  it('finds a straight path', () => {
    expect(shortestPath(open, { col: 0, row: 0 }, { col: 2, row: 0 })).toEqual(['right', 'right']);
  });

  it('goes around obstacles', () => {
    const path = shortestPath(blocked, { col: 0, row: 0 }, { col: 2, row: 0 });
    expect(path).toHaveLength(6);
    const result = walk(blocked, { col: 0, row: 0 }, defined(path));
    expect(result.status).toBe('completed');
    expect(result.position).toEqual({ col: 2, row: 0 });
  });

  it('returns null when the target is unreachable', () => {
    const walled: Grid = { cols: 3, rows: 1, obstacles: [{ col: 1, row: 0 }] };
    expect(shortestPath(walled, { col: 0, row: 0 }, { col: 2, row: 0 })).toBeNull();
  });
});
