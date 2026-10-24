import { describe, expect, it } from 'vitest';

import { at, last, literals, reversed } from './collections';

describe('collections', () => {
  it('keeps literal values', () => {
    expect(literals('a', 'b')).toEqual(['a', 'b']);
  });

  it('reverses a copy', () => {
    const items = [1, 2, 3];
    expect(reversed(items)).toEqual([3, 2, 1]);
    expect(items).toEqual([1, 2, 3]);
  });

  it('reads elements within bounds', () => {
    expect(at(['a', 'b'], 1)).toBe('b');
    expect(last([1, 2, 3])).toBe(3);
  });

  it('fails loudly out of bounds', () => {
    expect(() => at(['a'], 1)).toThrow(RangeError);
    expect(() => last([])).toThrow('out of bounds');
  });
});
