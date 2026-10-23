import { describe, expect, it } from 'vitest';

import { capture, defined } from './assert';

describe('defined', () => {
  it('returns defined values', () => {
    expect(defined(0)).toBe(0);
    expect(defined('')).toBe('');
  });

  it('throws on null and undefined', () => {
    expect(() => defined(null, 'x')).toThrow('Expected x to be defined');
    expect(() => defined(undefined)).toThrow('Expected value to be defined');
  });
});

describe('capture', () => {
  it('reads named groups', () => {
    const group = capture('3 plus 4', /(?<left>\d+) plus (?<right>\d+)/);
    expect(group('left')).toBe('3');
    expect(group('right')).toBe('4');
  });

  it('fails on missing matches or groups', () => {
    expect(() => capture('nope', /(?<a>\d)/)).toThrow('Expected a match');
    expect(() => capture('1', /\d/)('a')).toThrow('group "a"');
  });
});
