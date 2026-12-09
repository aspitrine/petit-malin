import { describe, expect, it, vi } from 'vitest';

import { gameProgress } from '@/test/progress';

import type { ProgressSnapshot, SessionSummary } from '../domain/progress';
import { InMemoryProgressRepository } from '../infrastructure/InMemoryProgressRepository';
import { ProgressService } from './ProgressService';

const perfect: SessionSummary = { gameId: 'g', difficulty: 1, rounds: [{ correct: true, attempts: 1 }] };

describe('ProgressService', () => {
  it('opens the next fixed puzzle after success even with one star, preserves replay scores, and stops at the end', async () => {
    const service = new ProgressService(new InMemoryProgressRepository());
    const summary: SessionSummary = { ...perfect, fixedLevel: { id: 'board-6', next: 7 } };
    const failed = await service.recordSession({ ...summary, rounds: [{ correct: false, attempts: 2 }] });
    expect(failed.stars).toBe(0);
    expect(failed.unlocked).toBeNull();
    const won = await service.recordSession({ ...summary, rounds: [{ correct: true, attempts: 12 }] });
    expect(won.stars).toBe(1);
    expect(won.unlocked).toBe(7);
    const improved = await service.recordSession(summary);
    expect(improved.stars).toBe(3);
    expect(improved.unlocked).toBeNull();
    const replay = await service.recordSession({ ...summary, rounds: [{ correct: true, attempts: 2 }] });
    expect(replay.stars).toBe(1);
    expect(replay.progress.fixedLevels?.['board-6']).toBe(3);
    expect(replay.progress.stars[1]).toBe(0);
    expect(
      (await service.recordSession({ ...summary, fixedLevel: { id: 'last-board', next: null } })).unlocked,
    ).toBeNull();
  });

  it('returns default progress for a new game', async () => {
    const service = new ProgressService(new InMemoryProgressRepository());
    expect(await service.getGameProgress('g')).toEqual(gameProgress('g', {}, 0));
  });

  it('records a session and returns stars and updated progress', async () => {
    const repository = new InMemoryProgressRepository();
    const service = new ProgressService(repository);
    const result = await service.recordSession(perfect);
    expect(result).toEqual({ stars: 3, progress: gameProgress('g', { 1: 3 }, 1), unlocked: 2 });
    expect((await repository.load())['g']?.plays).toBe(1);
    expect(await service.getSnapshot()).toEqual(await repository.load());
  });

  it('serializes concurrent recordings so none is lost', async () => {
    const service = new ProgressService(new InMemoryProgressRepository());
    await Promise.all([service.recordSession(perfect), service.recordSession(perfect)]);
    expect((await service.getGameProgress('g')).plays).toBe(2);
  });

  it('keeps working after a failed save', async () => {
    const repository = new InMemoryProgressRepository();
    const save = vi.spyOn(repository, 'save').mockRejectedValueOnce(new Error('disk full'));
    const service = new ProgressService(repository);
    await expect(service.recordSession(perfect)).rejects.toThrow('disk full');
    await expect(service.recordSession(perfect)).resolves.toMatchObject({ stars: 3 });
    expect(save).toHaveBeenCalledTimes(2);
  });

  it('notifies subscribers after a successful save or reset, until they unsubscribe', async () => {
    const service = new ProgressService(new InMemoryProgressRepository());
    const listener = vi.fn();
    const unsubscribe = service.subscribe(listener);
    await service.recordSession({ gameId: 'g', difficulty: 1, rounds: [{ correct: true, attempts: 1 }] });
    await service.reset();
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    await service.reset();
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('does not notify when the save fails', async () => {
    const repository = new InMemoryProgressRepository();
    vi.spyOn(repository, 'save').mockRejectedValue(new Error('disk full'));
    const service = new ProgressService(repository);
    const listener = vi.fn();
    service.subscribe(listener);
    await expect(service.recordSession({ gameId: 'g', difficulty: 1, rounds: [] })).rejects.toThrow('disk full');
    expect(listener).not.toHaveBeenCalled();
  });

  it('resets all progress', async () => {
    const initial: ProgressSnapshot = { g: gameProgress('g', { 3: 3 }, 9) };
    const service = new ProgressService(new InMemoryProgressRepository(initial));
    await service.reset();
    expect(await service.getSnapshot()).toEqual({});
  });
});
