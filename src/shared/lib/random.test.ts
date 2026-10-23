import { describe, expect, it } from 'vitest';

import { sequenceRandom } from '../test/sequenceRandom';
import { createSeededRandom, pick, randomInt, sample, scramble, shuffle } from './random';

describe('randomInt', () => {
  it('maps 0 to min and values close to 1 to max', () => {
    expect(randomInt(sequenceRandom([0]), 3, 7)).toBe(3);
    expect(randomInt(sequenceRandom([0.9999]), 3, 7)).toBe(7);
  });

  it('returns min when the range has a single value', () => {
    expect(randomInt(sequenceRandom([0.5]), 4, 4)).toBe(4);
  });

  it('rejects inverted ranges', () => {
    expect(() => randomInt(sequenceRandom([0]), 5, 1)).toThrow(RangeError);
  });
});

describe('pick', () => {
  it('picks the item at the drawn index', () => {
    expect(pick(sequenceRandom([0.5]), ['a', 'b', 'c', 'd'])).toBe('c');
  });

  it('throws on an empty list', () => {
    expect(() => pick(sequenceRandom([0]), [])).toThrow('empty');
  });
});

describe('shuffle', () => {
  it('keeps every element and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(createSeededRandom(1), input);
    expect(result).toHaveLength(5);
    expect(result.toSorted((a, b) => a - b)).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });

  it('handles empty and single element lists', () => {
    expect(shuffle(sequenceRandom([0]), [])).toEqual([]);
    expect(shuffle(sequenceRandom([0]), ['x'])).toEqual(['x']);
  });
});

describe('scramble', () => {
  it('never returns the items in order when another order exists', () => {
    for (let seed = 1; seed <= 50; seed++) {
      expect(scramble(createSeededRandom(seed), ['a', 'b'])).toEqual(['b', 'a']);
    }
  });

  it('gives up on lists with a single order', () => {
    expect(scramble(sequenceRandom([0.5]), ['x', 'x'])).toEqual(['x', 'x']);
  });
});

describe('sample', () => {
  it('returns the requested number of distinct elements', () => {
    const result = sample(createSeededRandom(3), ['a', 'b', 'c', 'd'], 3);
    expect(result).toHaveLength(3);
    expect(new Set(result).size).toBe(3);
  });

  it('accepts zero and the full length', () => {
    expect(sample(sequenceRandom([0]), [1, 2], 0)).toEqual([]);
    expect(sample(sequenceRandom([0]), [1, 2], 2)).toHaveLength(2);
  });

  it('rejects impossible counts', () => {
    expect(() => sample(sequenceRandom([0]), [1, 2], 3)).toThrow(RangeError);
    expect(() => sample(sequenceRandom([0]), [1, 2], -1)).toThrow(RangeError);
  });
});

describe('createSeededRandom', () => {
  it('is deterministic for a given seed', () => {
    const a = createSeededRandom(7);
    const b = createSeededRandom(7);
    expect(Array.from({ length: 5 }, () => a.next())).toEqual(Array.from({ length: 5 }, () => b.next()));
  });

  it('produces different sequences for different seeds', () => {
    expect(createSeededRandom(1).next()).not.toBe(createSeededRandom(2).next());
  });

  it('stays within [0, 1)', () => {
    const random = createSeededRandom(123);
    for (let i = 0; i < 1000; i++) {
      const value = random.next();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
