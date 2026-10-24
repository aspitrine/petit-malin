import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { TIMELINES, timelineGenerator } from './timelineGame';

describe('timelineGenerator', () => {
  it.each(DIFFICULTIES)('level %i has enough different timelines of the same length', (level) => {
    const timelines = TIMELINES[level];
    expect(timelines.length).toBeGreaterThanOrEqual(8);
    expect(new Set(timelines.map((timeline) => timeline.length)).size).toBe(1);
    expect(new Set(timelines.map((timeline) => timeline.join())).size).toBe(timelines.length);
  });

  it('grows from three steps to five', () => {
    expect(TIMELINES[1][0]).toHaveLength(3);
    expect(TIMELINES[5][0]).toHaveLength(5);
  });

  it('shuffles the steps of one timeline', () => {
    const exercise = timelineGenerator.generate(4, createSeededRandom(2));
    expect([...exercise.tiles].sort()).toEqual([...exercise.solution].sort());
    expect(exercise.tiles).not.toEqual(exercise.solution);
    expect(exercise.separator).toBe('→');
  });
});
