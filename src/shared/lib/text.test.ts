import { describe, expect, it } from 'vitest';

import { capitalize, counted, formatDecimal, formatNumber } from './text';

describe('capitalize', () => {
  it('upper-cases the first letter only', () => {
    expect(capitalize('ch')).toBe('Ch');
    expect(capitalize('é')).toBe('É');
    expect(capitalize('nous chantons')).toBe('Nous chantons');
    expect(capitalize('')).toBe('');
  });
});

describe('formatNumber', () => {
  it('separates thousands with a no-break space', () => {
    expect(formatNumber(7)).toBe('7');
    expect(formatNumber(345)).toBe('345');
    expect(formatNumber(2345)).toBe('2 345');
    expect(formatNumber(1000000)).toBe('1 000 000');
  });
});

describe('counted', () => {
  it('uses the plural from 2', () => {
    expect(counted(0, 'dizaine')).toBe('0 dizaine');
    expect(counted(1, 'dizaine')).toBe('1 dizaine');
    expect(counted(3, 'dizaine')).toBe('3 dizaines');
  });
});

describe('formatDecimal', () => {
  it.each<readonly [number, string]>([
    [3, '3'],
    [3.5, '3,5'],
    [0.1 + 0.2, '0,3'],
    [1250.75, '1 250,75'],
    [4.005, '4,005'],
  ])('writes %d as %s', (value, written) => {
    expect(formatDecimal(value).replace(/\s/g, ' ')).toBe(written);
  });
});
