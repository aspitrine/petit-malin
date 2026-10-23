import { describe, expect, it } from 'vitest';

import { gameProgress } from '@/test/progress';

import type { ProgressSnapshot } from '../domain/progress';
import { InMemoryProgressRepository } from './InMemoryProgressRepository';

describe('InMemoryProgressRepository', () => {
  it('starts empty by default and stores what is saved', async () => {
    const repository = new InMemoryProgressRepository();
    expect(await repository.load()).toEqual({});
    const snapshot: ProgressSnapshot = { g: gameProgress('g', { 1: 1 }, 1) };
    await repository.save(snapshot);
    expect(await repository.load()).toBe(snapshot);
  });
});
