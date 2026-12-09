import { describe, expect, it } from 'vitest';

import { DEFAULT_PROFILES } from '../domain/profiles';
import { KeyValueProfileRepository, parseProfiles, PROFILES_STORAGE_KEY } from './KeyValueProfileRepository';

describe('profile storage', () => {
  it('round-trips names, class and active child', async () => {
    const data = new Map<string, string>();
    const repository = new KeyValueProfileRepository({
      getItem: async (key) => data.get(key) ?? null,
      setItem: async (key, value) => {
        data.set(key, value);
      },
    });
    expect(await repository.load()).toBeNull();
    await repository.save(DEFAULT_PROFILES);
    expect(await repository.load()).toEqual(DEFAULT_PROFILES);
    expect(data.has(PROFILES_STORAGE_KEY)).toBe(true);
  });

  it.each([
    null,
    '{bad',
    'null',
    '3',
    '{}',
    '{"children":3,"activeId":"default"}',
    '{"children":[],"activeId":"default"}',
  ])('handles invalid registry %s', (raw) => {
    expect(parseProfiles(raw)).toBeNull();
  });

  it('drops invalid and duplicate children and falls back to the first profile for an invalid selection', () => {
    const children: readonly unknown[] = [
      ...DEFAULT_PROFILES.children,
      ...DEFAULT_PROFILES.children,
      null,
      'invalid',
      {},
      { id: '../escape', name: 'Alice', grade: null },
      { id: 'child-1', name: '', grade: null },
      { id: 'child-2', name: 3, grade: null },
      { id: 'child-3', name: 'A'.repeat(33), grade: null },
      { id: 'child-4', name: 'Alice', grade: 'unknown' },
      { id: 'child-5', name: ' Bob ', grade: 'CP' },
    ];
    expect(parseProfiles(JSON.stringify({ children, activeId: 'missing' }))).toEqual({
      children: [...DEFAULT_PROFILES.children, { id: 'child-5', name: 'Bob', grade: 'CP' }],
      activeId: 'default',
    });
  });
});
