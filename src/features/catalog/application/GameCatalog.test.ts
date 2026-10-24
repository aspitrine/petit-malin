import { describe, expect, it } from 'vitest';

import { createTestGame } from '@/test/testUtils';

import { GameCatalog } from './GameCatalog';

const logic = createTestGame({ id: 'logic-game', category: 'logic' });
const sounds = createTestGame({ id: 'sound-game', category: 'sounds' });

describe('GameCatalog', () => {
  const catalog = new GameCatalog([logic, sounds]);

  it('lists and finds games', () => {
    expect(catalog.allGames()).toEqual([logic, sounds]);
    expect(catalog.findGame('logic-game')).toBe(logic);
    expect(catalog.findGame('nope')).toBeUndefined();
    expect(catalog.getGame('sound-game')).toBe(sounds);
  });

  it('orders games by entry age, keeps ties stable and never mutates its input', () => {
    const older = createTestGame({ id: 'older', minAge: 9 });
    const younger = createTestGame({ id: 'younger', minAge: 5 });
    const sameAge = createTestGame({ id: 'same-age', minAge: 7 });
    const input = [older, logic, younger, sameAge];
    const sorted = new GameCatalog(input);
    expect(sorted.allGames().map((game) => game.id)).toEqual(['younger', 'logic-game', 'same-age', 'older']);
    expect(sorted.gamesIn('logic').map((game) => game.minAge)).toEqual([5, 7, 7, 9]);
    expect(input.map((game) => game.id)).toEqual(['older', 'logic-game', 'younger', 'same-age']);
  });

  it('throws when getting an unknown game', () => {
    expect(() => catalog.getGame('nope')).toThrow('Unknown game: nope');
  });

  it('filters games by category', () => {
    expect(catalog.gamesIn('logic')).toEqual([logic]);
    expect(catalog.gamesIn('writing')).toEqual([]);
  });

  it('filters games and categories by grade', () => {
    expect(catalog.gamesIn('logic', 'CM2')).toEqual([logic]);
    expect(catalog.gamesIn('sounds', 'CM2')).toEqual([]);
    expect(catalog.gamesIn('sounds', 'CE2')).toEqual([sounds]);
    expect(catalog.playableCategories('CM2').map((category) => category.id)).toEqual(['logic']);
    expect(catalog.playableCategories('GS')).toEqual([]);
  });

  it('only exposes categories that have games', () => {
    expect(catalog.playableCategories().map((category) => category.id)).toEqual(['logic', 'sounds']);
  });

  it('finds categories by id', () => {
    expect(catalog.findCategory('sounds')?.title).toBe('Sons');
    expect(catalog.findCategory('unknown')).toBeUndefined();
  });

  it('rejects duplicate ids', () => {
    expect(() => new GameCatalog([logic, logic])).toThrow('Duplicate game id');
  });

  it('rejects unknown categories', () => {
    expect(() => new GameCatalog([logic], [])).toThrow('Unknown category');
  });
});
