import { describe, expect, it } from 'vitest';

import type { DanceExercise } from '../types';
import { expandDance, isDanceSolution } from './dance';

const exercise: DanceExercise = { kind: 'dance', instruction: '', motif: ['hop', 'clap'], repetitions: 3 };

describe('dance programs', () => {
  it('expands a motif and accepts its repetition', () => {
    expect(expandDance(['hop', 'clap'], 2)).toEqual(['hop', 'clap', 'hop', 'clap']);
    expect(isDanceSolution(exercise, ['hop', 'clap'], 3)).toBe(true);
  });
  it('requires the right gestures, order, duration and a bounded loop', () => {
    expect(isDanceSolution(exercise, ['clap', 'hop'], 3)).toBe(false);
    expect(isDanceSolution(exercise, ['hop', 'clap'], 2)).toBe(false);
    expect(isDanceSolution(exercise, ['hop', 'clap', 'hop', 'clap', 'hop', 'clap'], 1)).toBe(false);
    expect(isDanceSolution(exercise, [], 3)).toBe(false);
    for (const repeat of [0, -1, 1.5, 5, NaN]) expect(isDanceSolution(exercise, ['hop', 'clap'], repeat)).toBe(false);
  });
});
