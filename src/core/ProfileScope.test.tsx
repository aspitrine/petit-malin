import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { HomeScreen } from '@/features/catalog/ui/HomeScreen';
import { InMemoryProfileRepository } from '@/features/profiles/infrastructure/InMemoryProfileRepository';
import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { createTestDependencies } from '@/test/testUtils';

import { ProfileScope } from './ProfileScope';

describe('ProfileScope', () => {
  it('keeps progress, resets and preferred classes isolated, including a save finishing after switching', async () => {
    const { dependencies } = createTestDependencies();
    render(
      <ProfileScope dependencies={dependencies}>
        <HomeScreen onSelectCategory={vi.fn()} onOpenParents={vi.fn()} onOpenProfiles={vi.fn()} />
      </ProfileScope>,
    );
    await screen.findByRole('button', { name: 'Profil : Enfant 1' });
    const alice = dependencies.progressForProfile('default');
    const bob = dependencies.progressForProfile('child-1');
    expect(alice).toBe(dependencies.progress);
    expect(bob).toBe(dependencies.progressForProfile('child-1'));
    await act(async () => {
      await dependencies.profiles.update('default', 'Alice', 'CP');
      await alice.recordSession({ gameId: 'test-game', difficulty: 1, rounds: [{ correct: true, attempts: 1 }] });
    });
    expect(screen.getByRole('radio', { name: 'Classe de CP' }).getAttribute('aria-checked')).toBe('true');
    await act(() => dependencies.profiles.create('Bob', 'CE2'));
    expect(await screen.findByRole('button', { name: 'Profil : Bob' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Classe de CE2' }).getAttribute('aria-checked')).toBe('true');
    expect(await bob.getSnapshot()).toEqual({});
    await act(async () => {
      const recording = alice.recordSession({
        gameId: 'test-game',
        difficulty: 2,
        rounds: [{ correct: true, attempts: 1 }],
      });
      await dependencies.profiles.select('default');
      await recording;
    });
    expect((await alice.getGameProgress('test-game')).stars[2]).toBe(3);
    expect(await bob.getSnapshot()).toEqual({});
    await bob.reset();
    expect((await alice.getGameProgress('test-game')).stars[1]).toBe(3);
  });

  it('offers a retry when profiles cannot load', async () => {
    const { dependencies } = createTestDependencies();
    vi.spyOn(dependencies.profiles, 'initialize').mockRejectedValueOnce(new Error('offline'));
    render(
      <ProfileScope dependencies={dependencies}>
        <HomeScreen onSelectCategory={vi.fn()} onOpenParents={vi.fn()} />
      </ProfileScope>,
    );
    await screen.findByText('Impossible de charger les profils.');
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByText('Petit Malin')).toBeTruthy();
  });

  it('restores profile registry and separately persisted progress on a fresh app instance', async () => {
    const profiles = new InMemoryProfileRepository();
    const old = new InMemoryProgressRepository();
    const repositories = new Map<string, InMemoryProgressRepository>();
    const repositoryFor = (id: string) => {
      const repository = repositories.get(id) ?? new InMemoryProgressRepository();
      repositories.set(id, repository);
      return repository;
    };
    const { createAppDependencies } = await import('./createAppDependencies');
    const options = {
      repository: old,
      speech: { speak: vi.fn(), stop: vi.fn() },
      profileRepository: profiles,
      profileProgressRepository: repositoryFor,
    };
    const first = createAppDependencies(options);
    await first.profiles.create('Bob', 'CE1');
    await first.progressForProfile('child-1').recordSession({
      gameId: 'parking',
      difficulty: 1,
      fixedLevel: { id: 'board', next: 2 },
      rounds: [{ correct: true, attempts: 1 }],
    });
    const restored = createAppDependencies(options);
    await restored.profiles.initialize();
    expect(restored.profiles.getSnapshot()?.activeId).toBe('child-1');
    expect((await restored.progressForProfile('child-1').getGameProgress('parking')).fixedLevels?.['board']).toBe(3);
    expect(await restored.progress.getSnapshot()).toEqual({});
  });
});
