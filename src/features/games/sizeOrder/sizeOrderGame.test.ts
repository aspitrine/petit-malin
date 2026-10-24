import { describe, expect, it } from 'vitest';

import { sortSolution } from '@/features/exercises/domain/sort';
import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { sizeOrderGenerator } from './sizeOrderGame';

const scaleOf = (id: string, exercise: ReturnType<typeof sizeOrderGenerator.generate>): number => {
  const display = exercise.items.find((item) => item.id === id)?.display;
  return display?.kind === 'picture' ? (display.scale ?? 1) : 0;
};

describe('sizeOrderGenerator', () => {
  it.each(DIFFICULTIES)('expects growing sizes from the first slot at level %i', (level) => {
    const exercise = sizeOrderGenerator.generate(level, createSeededRandom(level));
    const scales = sortSolution(exercise).map((placement) => scaleOf(placement.item, exercise));
    expect(scales).toEqual([...scales].sort((a, b) => a - b));
    expect(exercise.layout).toBe('slots');
  });

  it('guides the youngest with shadows, then with numbers', () => {
    expect(sizeOrderGenerator.generate(1, createSeededRandom(1)).bins[0]?.display).toMatchObject({ silhouette: true });
    expect(sizeOrderGenerator.generate(4, createSeededRandom(1)).bins[0]?.display).toEqual({ kind: 'text', text: '1' });
  });
});
