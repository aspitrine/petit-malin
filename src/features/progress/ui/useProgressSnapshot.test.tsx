import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { DependenciesProvider } from '@/core/DependenciesContext';
import { gameProgress } from '@/test/progress';
import { createTestDependencies } from '@/test/testUtils';

import type { ProgressSnapshot } from '../domain/progress';
import { InMemoryProgressRepository } from '../infrastructure/InMemoryProgressRepository';
import { useProgressSnapshot } from './useProgressSnapshot';

function setupWithDependencies(repository = new InMemoryProgressRepository()) {
  const { dependencies } = createTestDependencies({ repository });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <DependenciesProvider value={dependencies}>{children}</DependenciesProvider>
  );
  return { dependencies, hook: renderHook(() => useProgressSnapshot(), { wrapper }) };
}

const setup = (repository?: InMemoryProgressRepository) => setupWithDependencies(repository).hook;

describe('useProgressSnapshot', () => {
  it('loads the snapshot', async () => {
    const hook = setup(new InMemoryProgressRepository({ a: gameProgress('a', { 1: 1 }, 1) }));
    expect(hook.result.current.loading).toBe(true);
    await waitFor(() => expect(hook.result.current.loading).toBe(false));
    expect(Object.keys(hook.result.current.snapshot)).toEqual(['a']);
  });

  it('falls back to an empty snapshot when loading fails', async () => {
    const repository = new InMemoryProgressRepository();
    vi.spyOn(repository, 'load').mockRejectedValue(new Error('boom'));
    const hook = setup(repository);
    await waitFor(() => expect(hook.result.current.loading).toBe(false));
    expect(hook.result.current.snapshot).toEqual({});
  });

  it('reloads on demand', async () => {
    const repository = new InMemoryProgressRepository();
    const hook = setup(repository);
    await waitFor(() => expect(hook.result.current.loading).toBe(false));
    await repository.save({ z: gameProgress('z', { 1: 2 }, 1) });
    await act(() => hook.result.current.reload());
    await waitFor(() => expect(Object.keys(hook.result.current.snapshot)).toEqual(['z']));
  });

  it('refreshes when a game played on top of the screen records progress', async () => {
    const { dependencies, hook } = setupWithDependencies();
    await waitFor(() => expect(hook.result.current.loading).toBe(false));
    await act(() =>
      dependencies.progress.recordSession({
        gameId: 'sequences',
        difficulty: 1,
        rounds: [{ correct: true, attempts: 1 }],
      }),
    );
    await waitFor(() => expect(Object.keys(hook.result.current.snapshot)).toEqual(['sequences']));
  });

  it('stops listening once unmounted', async () => {
    const { dependencies, hook } = setupWithDependencies();
    const load = vi.spyOn(dependencies.progress, 'getSnapshot');
    await waitFor(() => expect(hook.result.current.loading).toBe(false));
    hook.unmount();
    load.mockClear();
    await dependencies.progress.reset();
    expect(load).not.toHaveBeenCalled();
  });

  it('ignores results arriving after unmount', async () => {
    const repository = new InMemoryProgressRepository();
    let resolve: (value: ProgressSnapshot) => void = () => undefined;
    vi.spyOn(repository, 'load').mockImplementation(() => new Promise((r) => (resolve = r)));
    const hook = setup(repository);
    hook.unmount();
    await act(async () => resolve({ late: gameProgress('late', { 1: 1 }, 1) }));
    expect(hook.result.current.snapshot).toEqual({});
  });
});
