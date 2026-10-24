import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { DEFAULT_GAMES } from '@/features/games';
import { defined } from '@/shared/test/assert';

import { COURSES } from './gameCourses';
import { getGameHelp, hideSpoilers } from './gameHelp';

describe('game help', () => {
  it.each(DEFAULT_GAMES)('has a short lesson for every level of $id', (game) => {
    for (const level of DIFFICULTIES) {
      const help = defined(getGameHelp(game.id, level));
      expect(help.title.length).toBeGreaterThan(0);
      expect(help.rule.length).toBeGreaterThan(0);
      expect(help.example.length).toBeGreaterThan(0);
      expect(help.tip.length).toBeGreaterThan(0);
      expect([help.rule, help.example, help.tip].join(' ').split(/\s+/).length).toBeLessThanOrEqual(130);
    }
  });

  it('adapts conjugation reminders to the tense taught at the chosen level', () => {
    expect(defined(getGameHelp('conjugation', 1)).example).toContain('présent');
    expect(defined(getGameHelp('conjugation', 3)).title).toBe('Le futur');
    expect(defined(getGameHelp('conjugation', 5)).title).toBe('Le passé composé');
  });

  it.each(Object.entries(COURSES))('gives a full course for %s', (id, course) => {
    expect(DEFAULT_GAMES.map((game) => game.id)).toContain(id);
    expect(defined(course).length).toBeGreaterThan(0);
    for (const part of defined(course)) {
      expect(part.heading.length).toBeGreaterThan(0);
      expect(part.rules.length).toBeGreaterThan(0);
    }
    expect(defined(getGameHelp(id, 1)).course).toBe(course);
  });

  it('hides the examples and tip sentences that would answer the question', () => {
    const help = defined(getGameHelp('tricky-plurals', 2));
    const hidden = hideSpoilers({ ...help, tip: 'Un truc. Des chevaux.' }, (sentence) => sentence.includes('chevaux'));
    expect(hidden.tip).toBe('Un truc.');
    expect(hideSpoilers(help, () => true).example).toBe('');
    expect(hideSpoilers(help, () => true).course?.every((part) => part.examples.length === 0)).toBe(true);
    expect(hideSpoilers(defined(getGameHelp('robot', 1)), () => true).course).toBeUndefined();
  });

  it('does not invent rules for an unknown game', () => {
    expect(getGameHelp('unknown-game', 1)).toBeUndefined();
  });
});
