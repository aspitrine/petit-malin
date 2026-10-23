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

  it('throws when getting an unknown game', () => {
    expect(() => catalog.getGame('nope')).toThrow('Unknown game: nope');
  });

  it('filters games by category', () => {
    expect(catalog.gamesIn('logic')).toEqual([logic]);
    expect(catalog.gamesIn('writing')).toEqual([]);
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
