import { describe, expect, it } from 'vitest';

import type { DebugExercise } from '../types';
import { isDebugSolution, solveDebug } from './debug';

const exercise: DebugExercise = {
  kind: 'debug',
  instruction: '',
  cols: 3,
  rows: 2,
  start: { col: 0, row: 0 },
  target: { col: 2, row: 0 },
  obstacles: [],
  program: ['right', 'down'],
};

describe('robot repair', () => {
  it('repairs exactly one instruction and reaches the target', () => {
    expect(solveDebug(exercise)).toEqual(['right', 'right']);
    expect(isDebugSolution(exercise, ['right', 'right'])).toBe(true);
  });
  it('rejects unedited, shortened or still-broken programs', () => {
    expect(isDebugSolution(exercise, exercise.program)).toBe(false);
    expect(isDebugSolution(exercise, ['right'])).toBe(false);
    expect(isDebugSolution(exercise, ['down', 'right'])).toBe(false);
    expect(isDebugSolution(exercise, ['right', 'up'])).toBe(false);
    expect(solveDebug({ ...exercise, obstacles: [{ col: 1, row: 0 }] })).toBeNull();
  });
});
