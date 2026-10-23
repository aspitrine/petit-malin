import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import type { Operation } from './arithmeticGame';
import { ARITHMETIC_LEVELS, arithmeticGenerator, drawOperands } from './arithmeticGame';

describe('drawOperands', () => {
  const operations: readonly Operation[] = ['addition', 'subtraction'];
  it.each(operations)('%s keeps operands and result between 1 and max', (operation) => {
    for (let seed = 1; seed <= 100; seed++) {
      const { left, right, result } = drawOperands(createSeededRandom(seed), operation, 10);
      expect(Math.min(left, right, result)).toBeGreaterThanOrEqual(1);
      expect(Math.max(left, right, result)).toBeLessThanOrEqual(10);
      expect(operation === 'addition' ? left + right : left - right).toBe(result);
    }
  });
});

describe('arithmeticGenerator', () => {
  it('only adds at level 1, with pictures', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = arithmeticGenerator.generate(1, createSeededRandom(seed));
      const group = capture(exercise.instruction, /^Combien font (?<left>\d+) plus (?<right>\d+) \?$/);
      expect(exercise.prompt).toEqual([
        expect.objectContaining({ kind: 'picture', count: Number(group('left')) }),
        { kind: 'symbol', symbol: 'plus' },
        expect.objectContaining({ kind: 'picture', count: Number(group('right')) }),
        { kind: 'symbol', symbol: 'equals' },
        { kind: 'symbol', symbol: 'unknown' },
      ]);
    }
  });

  const operatorsAt = (difficulty: Difficulty) =>
    new Set(
      Array.from({ length: 40 }, (_, seed) =>
        JSON.stringify(arithmeticGenerator.generate(difficulty, createSeededRandom(seed)).prompt[1]),
      ),
    );

  it('only adds up to level 2, then mixes additions and subtractions from level 3', () => {
    expect(operatorsAt(2).size).toBe(1);
    expect(operatorsAt(3).size).toBe(2);
  });

  it('uses written numbers from level 4', () => {
    expect(arithmeticGenerator.generate(3, createSeededRandom(4)).prompt[0]?.kind).toBe('picture');
    const exercise = arithmeticGenerator.generate(4, createSeededRandom(4));
    expect(exercise.prompt[0]?.kind).toBe('text');
    expect(exercise.prompt[2]?.kind).toBe('text');
  });

  it.each(DIFFICULTIES)('expects the correct result at level %i', (difficulty) => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = arithmeticGenerator.generate(difficulty, createSeededRandom(seed));
      const group = capture(exercise.instruction, /(?<left>\d+) (?<word>plus|moins) (?<right>\d+)/);
      const [left, right] = [Number(group('left')), Number(group('right'))];
      const expected = group('word') === 'plus' ? left + right : left - right;
      expect(exercise.correctOptionId).toBe(String(expected));
      expect(exercise.options).toHaveLength(ARITHMETIC_LEVELS[difficulty].options);
    }
  });
});
