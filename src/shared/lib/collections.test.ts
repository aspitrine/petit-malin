import { describe, expect, it } from 'vitest';

import { at, last, literals } from './collections';

describe('collections', () => {
  it('keeps literal values', () => {
    expect(literals('a', 'b')).toEqual(['a', 'b']);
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
