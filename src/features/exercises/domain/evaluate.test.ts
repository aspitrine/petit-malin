import { describe, expect, it } from 'vitest';

import { choiceExercise } from '@/test/testUtils';

import { evaluateAnswer, isPathSolution } from './evaluate';
import type { GridExercise, OrderExercise, PathExercise, SpellingExercise } from './types';

const path: PathExercise = {
  kind: 'path',
  instruction: '',
  cols: 3,
  rows: 3,
  start: { col: 0, row: 0 },
  target: { col: 2, row: 0 },
  obstacles: [{ col: 1, row: 1 }],
  maxMoves: 4,
};

const spelling: SpellingExercise = {
  kind: 'spelling',
  instruction: '',
  word: 'CHAT',
  picture: 'cat',
  tiles: ['T', 'A', 'H', 'C'],
};

describe('evaluateAnswer – choice', () => {
  it('accepts the correct option', () => {
    expect(evaluateAnswer(choiceExercise(), { kind: 'choice', optionId: 'a' })).toBe(true);
  });

  it('rejects another option', () => {
    expect(evaluateAnswer(choiceExercise(), { kind: 'choice', optionId: 'b' })).toBe(false);
  });
});

describe('evaluateAnswer – path', () => {
  it('accepts the shortest path', () => {
    expect(evaluateAnswer(path, { kind: 'path', moves: ['right', 'right'] })).toBe(true);
  });

  it('accepts a detour within the move budget', () => {
    expect(isPathSolution(path, ['down', 'up', 'right', 'right'])).toBe(true);
  });

  it('rejects programs longer than the budget', () => {
    expect(isPathSolution(path, ['down', 'up', 'down', 'up', 'right', 'right'])).toBe(false);
  });

  it('rejects an empty program', () => {
    expect(isPathSolution(path, [])).toBe(false);
  });

  it('rejects a program that crashes', () => {
    expect(isPathSolution(path, ['up', 'right', 'right'])).toBe(false);
  });

  it('rejects a program that ends elsewhere', () => {
    expect(isPathSolution(path, ['right'])).toBe(false);
  });
});

describe('evaluateAnswer – spelling', () => {
  it('accepts letters in the right order', () => {
    expect(evaluateAnswer(spelling, { kind: 'spelling', letters: ['C', 'H', 'A', 'T'] })).toBe(true);
  });

  it('rejects letters in the wrong order', () => {
    expect(evaluateAnswer(spelling, { kind: 'spelling', letters: ['C', 'A', 'H', 'T'] })).toBe(false);
  });
});

describe('evaluateAnswer – order', () => {
  const order: OrderExercise = {
    kind: 'order',
    instruction: '',
    prompt: [],
    solution: ['Le', 'chat', 'dort', '.'],
    tiles: ['dort', '.', 'chat', 'Le', 'dorment'],
  };

  it('accepts the pieces in the right order', () => {
    expect(evaluateAnswer(order, { kind: 'order', pieces: ['Le', 'chat', 'dort', '.'] })).toBe(true);
  });

  it('rejects another order, a trap or a missing piece', () => {
    expect(evaluateAnswer(order, { kind: 'order', pieces: ['Le', 'dort', 'chat', '.'] })).toBe(false);
    expect(evaluateAnswer(order, { kind: 'order', pieces: ['Le', 'chat', 'dorment', '.'] })).toBe(false);
    expect(evaluateAnswer(order, { kind: 'order', pieces: ['Le', 'chat', 'dort'] })).toBe(false);
  });
});

describe('evaluateAnswer – grid', () => {
  const grid: GridExercise = {
    kind: 'grid',
    instruction: '',
    cols: 4,
    rows: 2,
    given: [{ col: 1, row: 0 }],
    solution: [
      { col: 2, row: 0 },
      { col: 3, row: 1 },
    ],
  };

  it('accepts the solution cells in any order', () => {
    expect(
      evaluateAnswer(grid, {
        kind: 'grid',
        cells: [
          { col: 3, row: 1 },
          { col: 2, row: 0 },
        ],
      }),
    ).toBe(true);
  });

  it('rejects a missing or an extra cell', () => {
    expect(evaluateAnswer(grid, { kind: 'grid', cells: [{ col: 2, row: 0 }] })).toBe(false);
    expect(
      evaluateAnswer(grid, {
        kind: 'grid',
        cells: [
          { col: 2, row: 0 },
          { col: 3, row: 1 },
          { col: 0, row: 0 },
        ],
      }),
    ).toBe(false);
  });
});

describe('evaluateAnswer – mismatched kinds', () => {
  it('rejects an answer of another kind', () => {
    expect(evaluateAnswer(spelling, { kind: 'choice', optionId: 'CHAT' })).toBe(false);
  });
});
