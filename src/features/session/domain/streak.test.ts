import { describe, expect, it } from 'vitest';

import { streakOf } from './streak';

const won = { correct: true, attempts: 1 };
const second = { correct: true, attempts: 2 };
const lost = { correct: false, attempts: 2 };

describe('streakOf', () => {
  it('counts the rounds won first time at the end of the session', () => {
    expect(streakOf([])).toBe(0);
    expect(streakOf([won, won])).toBe(2);
    expect(streakOf([won, lost, won, won, won])).toBe(3);
  });

  it('breaks on a lost round or a second attempt', () => {
    expect(streakOf([won, lost])).toBe(0);
    expect(streakOf([won, second])).toBe(0);
  });
});
