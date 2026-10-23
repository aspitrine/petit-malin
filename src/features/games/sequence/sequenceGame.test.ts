import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';
import type { Visual } from '@/shared/visual/visual';

import { expandPattern, SEQUENCE_PATTERNS, SEQUENCE_SYMBOLS, sequenceGenerator } from './sequenceGame';

const idOf = (visual: Visual | undefined): string =>
  visual?.kind === 'shape' ? `${visual.shape}-${visual.tint}` : `not a shape: ${JSON.stringify(visual)}`;

describe('SEQUENCE_SYMBOLS', () => {
  it('are all distinct', () => {
    expect(new Set(SEQUENCE_SYMBOLS.map((item) => item.id)).size).toBe(SEQUENCE_SYMBOLS.length);
    expect(SEQUENCE_SYMBOLS.every((item) => item.id === `${item.shape}-${item.tint}`)).toBe(true);
  });
});

describe('expandPattern', () => {
  it('fails on a pattern letter without symbol', () => {
    expect(() => expandPattern('AC', new Map([['A', 'x']]), 2)).toThrow('No symbol for letter "C"');
  });

  it('repeats the pattern up to the requested length', () => {
    expect(
      expandPattern(
        'AAB',
        new Map([
          ['A', 'x'],
          ['B', 'y'],
        ]),
        7,
      ),
    ).toEqual(['x', 'x', 'y', 'x', 'x', 'y', 'x']);
  });
});

describe('sequenceGenerator', () => {
  it('hides the last element behind a question mark', () => {
    const exercise = sequenceGenerator.generate(1, createSeededRandom(1));
    expect(exercise.prompt[exercise.prompt.length - 1]).toEqual({ kind: 'symbol', symbol: 'unknown' });
    expect(exercise.prompt).toHaveLength(6);
  });

  it('asks for the element that continues the pattern', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = sequenceGenerator.generate(1, createSeededRandom(seed));
      // AB pattern repeated 3 times: the hidden 6th element equals the 2nd one.
      expect(exercise.correctOptionId).toBe(idOf(exercise.prompt[1]));
      expect(idOf(exercise.prompt[0])).not.toBe(idOf(exercise.prompt[1]));
    }
  });

  it('names options for screen readers', () => {
    const exercise = sequenceGenerator.generate(2, createSeededRandom(4));
    for (const option of exercise.options) {
      expect(option.accessibilityLabel).toBe(defined(SEQUENCE_SYMBOLS.find((item) => item.id === option.id)).name);
    }
  });

  it.each<readonly [Difficulty, number]>([
    [1, 3],
    [2, 3],
    [3, 3],
    [4, 4],
    [5, 4],
  ])('offers the right number of options at level %i', (difficulty, count) => {
    expect(sequenceGenerator.generate(difficulty, createSeededRandom(5)).options).toHaveLength(count);
  });

  it('uses longer patterns as difficulty grows', () => {
    for (const difficulty of DIFFICULTIES) {
      const lengths = SEQUENCE_PATTERNS[difficulty].map((pattern) => pattern.length);
      const exercise = sequenceGenerator.generate(difficulty, createSeededRandom(3));
      expect(lengths.map((length) => length * 3 - 1)).toContain(exercise.prompt.length - 1);
    }
  });
});
