import { describe, expect, it } from 'vitest';

import { gameProgress } from '@/test/progress';

import {
  KeyValueProgressRepository,
  LEGACY_PROGRESS_STORAGE_KEY,
  migrateLegacySnapshot,
  parseSnapshot,
  PROGRESS_STORAGE_KEY,
  type KeyValueStorage,
} from './KeyValueProgressRepository';

class FakeStorage implements KeyValueStorage {
  readonly data = new Map<string, string>();
  async getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  async setItem(key: string, value: string) {
    this.data.set(key, value);
  }
}

const valid = gameProgress('g', { 1: 3, 2: 1 }, 3);
const stored = (value: unknown) => JSON.stringify(value);

describe('parseSnapshot', () => {
  it('returns an empty snapshot for missing data', () => {
    expect(parseSnapshot(null)).toEqual({});
    expect(parseSnapshot('')).toEqual({});
  });

  it('ignores invalid JSON and non-object roots', () => {
    expect(parseSnapshot('{oops')).toEqual({});
    expect(parseSnapshot('[]')).toEqual({});
    expect(parseSnapshot('null')).toEqual({});
    expect(parseSnapshot('42')).toEqual({});
  });

  it('keeps valid entries', () => {
    expect(parseSnapshot(stored({ g: valid }))).toEqual({ g: valid });
  });

  it('reads fixed puzzle scores and drops corrupted puzzle scores without losing the game', () => {
    expect(parseSnapshot(stored({ g: { ...valid, fixedLevels: { 'board-6': 3, invalid: 9 } } }))).toEqual({
      g: { ...valid, fixedLevels: { 'board-6': 3 } },
    });
    for (const fixedLevels of [null, 3, [], 'invalid']) {
      expect(parseSnapshot(stored({ g: { ...valid, fixedLevels } }))).toEqual({ g: valid });
    }
  });

  const invalid: readonly (readonly [string, unknown])[] = [
    ['not an object', 'x'],
    ['null', null],
    ['missing gameId', { stars: valid.stars, plays: 1 }],
    ['mismatched key', { ...valid, gameId: 'other' }],
    ['stars not an object', { ...valid, stars: 3 }],
    ['a missing level', { ...valid, stars: { 1: 3, 2: 1, 3: 0, 4: 0 } }],
    ['bad stars', { ...valid, stars: { ...valid.stars, 2: 5 } }],
    ['negative plays', { ...valid, plays: -1 }],
    ['fractional plays', { ...valid, plays: 1.5 }],
  ];
  it.each(invalid)('drops entries with %s', (_, entry) => {
    const ok = gameProgress('ok');
    expect(parseSnapshot(stored({ g: entry, ok }))).toEqual({ ok });
  });
});

describe('migrateLegacySnapshot', () => {
  const legacy = (difficulty: unknown, bestStars: unknown = 2, gameId = 'g') => ({
    gameId,
    difficulty,
    bestStars,
    plays: 4,
  });

  it('keeps the best score of a game still at level 1', () => {
    expect(migrateLegacySnapshot(stored({ g: legacy(1, 2) }))).toEqual({ g: gameProgress('g', { 1: 2 }, 4) });
  });

  it('marks every level below the reached one as passed', () => {
    expect(migrateLegacySnapshot(stored({ g: legacy(3) }))).toEqual({ g: gameProgress('g', { 1: 3, 2: 3 }, 4) });
  });

  const invalid: readonly (readonly [string, unknown])[] = [
    ['not an object', 7],
    ['missing fields', { gameId: 'g' }],
    ['bad level', legacy(9)],
    ['bad stars', legacy(1, 7)],
    ['mismatched key', legacy(1, 1, 'other')],
  ];
  it.each(invalid)('drops entries with %s', (_, entry) => {
    expect(migrateLegacySnapshot(stored({ g: entry }))).toEqual({});
  });

  it('ignores corrupted data', () => {
    expect(migrateLegacySnapshot('{oops')).toEqual({});
  });
});

describe('KeyValueProgressRepository', () => {
  it('preserves fixed puzzles and the previous progress when the app is reopened', async () => {
    const storage = new FakeStorage();
    const progress = { ...valid, fixedLevels: { 'board-1': 1, 'board-6': 3 } } satisfies typeof valid;
    await new KeyValueProgressRepository(storage).save({ g: progress });
    expect(await new KeyValueProgressRepository(storage).load()).toEqual({ g: progress });
  });
  it('round-trips a snapshot under the default key', async () => {
    const storage = new FakeStorage();
    const repository = new KeyValueProgressRepository(storage);
    await repository.save({ g: valid });
    expect(storage.data.has(PROGRESS_STORAGE_KEY)).toBe(true);
    expect(await repository.load()).toEqual({ g: valid });
  });

  it('supports a custom key', async () => {
    const storage = new FakeStorage();
    await new KeyValueProgressRepository(storage, 'k').save({});
    expect(storage.data.get('k')).toBe('{}');
  });

  it('loads an empty snapshot from an empty storage', async () => {
    expect(await new KeyValueProgressRepository(new FakeStorage()).load()).toEqual({});
  });

  it('migrates the previous save format when there is no new save yet', async () => {
    const storage = new FakeStorage();
    storage.data.set(
      LEGACY_PROGRESS_STORAGE_KEY,
      stored({ g: { gameId: 'g', difficulty: 2, bestStars: 3, plays: 2 } }),
    );
    const repository = new KeyValueProgressRepository(storage);
    expect(await repository.load()).toEqual({ g: gameProgress('g', { 1: 3 }, 2) });
    await repository.save({ g: valid });
    expect(await repository.load()).toEqual({ g: valid });
  });
});
