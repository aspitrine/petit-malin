import { describe, expect, it } from 'vitest';

import { groups, picture, PICTURES, picturesOf, shape, symbol, text } from './visual';

describe('visual builders', () => {
  it('build each kind of visual', () => {
    expect(picture('cat')).toEqual({ kind: 'picture', picture: 'cat' });
    expect(picture('cat', 3)).toEqual({ kind: 'picture', picture: 'cat', count: 3 });
    expect(shape('star', 'yellow')).toEqual({ kind: 'shape', shape: 'star', tint: 'yellow' });
    expect(text(12)).toEqual({ kind: 'text', text: '12' });
    expect(symbol('times')).toEqual({ kind: 'symbol', symbol: 'times' });
    expect(groups('apple', 3, 2)).toEqual({ kind: 'groups', picture: 'apple', groups: 3, perGroup: 2 });
  });
});

describe('picturesOf', () => {
  it('lists illustrations needed by a visual', () => {
    expect(picturesOf(picture('cat', 2))).toEqual(['cat']);
    expect(picturesOf(groups('apple', 2, 2))).toEqual(['apple']);
    expect(picturesOf(text('A'))).toEqual([]);
    expect(picturesOf(shape('circle', 'red'))).toEqual([]);
  });
});

describe('PICTURES', () => {
  it('has unique ids', () => {
    expect(new Set(PICTURES).size).toBe(PICTURES.length);
  });
});
