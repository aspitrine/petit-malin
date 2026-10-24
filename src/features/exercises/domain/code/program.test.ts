import { describe, expect, it } from 'vitest';

import type { CodeExercise, CodeProgram } from '../types';
import { expand, isCodeSolution, runCode } from './program';

const exercise: CodeExercise = {
  kind: 'code',
  scenery: 'workshop',
  instruction: '',
  cols: 4,
  rows: 3,
  start: { col: 0, row: 0 },
  target: { col: 2, row: 2 },
  obstacles: [{ col: 3, row: 0 }],
  blocks: ['step', 'slide', 'call'],
  maxMain: 3,
  maxProcedure: 2,
  solution: {
    main: [{ op: 'call' }, { op: 'call' }],
    procedure: [
      { op: 'step', direction: 'right' },
      { op: 'step', direction: 'down' },
    ],
  },
};

describe('code programs', () => {
  it('inlines the procedure and ignores a call inside it', () => {
    expect(expand({ main: [{ op: 'call' }], procedure: [{ op: 'call' }, { op: 'step', direction: 'up' }] })).toEqual([
      { op: 'step', direction: 'up' },
    ]);
  });

  it('slides until a rock or the edge, and a blocked slide does nothing', () => {
    const run = runCode(exercise, exercise.start, {
      main: [
        { op: 'slide', direction: 'right' },
        { op: 'slide', direction: 'up' },
        { op: 'slide', direction: 'down' },
      ],
      procedure: [],
    });
    expect(run.status).toBe('completed');
    expect(run.position).toEqual({ col: 2, row: 2 });
    expect(run.trail).toHaveLength(5);
  });

  it('crashes on a blocked step', () => {
    expect(runCode(exercise, exercise.start, { main: [{ op: 'step', direction: 'up' }], procedure: [] }).status).toBe(
      'crashed',
    );
  });

  it('accepts a program that reaches the star within the limits', () => {
    expect(isCodeSolution(exercise, exercise.solution)).toBe(true);
  });

  it.each<readonly [string, CodeProgram]>([
    ['empty', { main: [], procedure: [] }],
    ['too long', { main: [{ op: 'call' }, { op: 'call' }, { op: 'call' }, { op: 'call' }], procedure: [] }],
    ['long procedure', { main: [{ op: 'call' }], procedure: Array.from({ length: 3 }, () => ({ op: 'call' })) }],
    ['recursive', { main: [{ op: 'call' }], procedure: [{ op: 'call' }] }],
    ['wrong place', { main: [{ op: 'step', direction: 'down' }], procedure: [] }],
  ])('rejects a program that is %s', (_, program) => {
    expect(isCodeSolution(exercise, program)).toBe(false);
  });

  it('rejects blocks the game does not offer', () => {
    expect(
      isCodeSolution(
        { ...exercise, blocks: ['step', 'call'] },
        { main: [{ op: 'slide', direction: 'down' }], procedure: [] },
      ),
    ).toBe(false);
  });
});
