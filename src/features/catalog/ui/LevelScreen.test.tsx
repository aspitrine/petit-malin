import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { gameProgress } from '@/test/progress';
import { createTestDependencies, createTestGame, renderWithDependencies } from '@/test/testUtils';

import { LevelScreen } from './LevelScreen';

const games = [createTestGame({ id: 'a', title: 'Jeu A' })];

function renderLevels(repository = new InMemoryProgressRepository(), gameId = 'a') {
  const { dependencies } = createTestDependencies({ games, repository });
  const onSelectLevel = vi.fn();
  const onBack = vi.fn();
  renderWithDependencies(<LevelScreen gameId={gameId} onSelectLevel={onSelectLevel} onBack={onBack} />, dependencies);
  return { dependencies, onSelectLevel, onBack };
}

describe('LevelScreen', () => {
  it('opens only level 1 for a new game', async () => {
    renderLevels();
    expect(screen.getByText('Jeu A')).toBeTruthy();
    expect(await screen.findByRole('button', { name: 'Niveau 1' })).toBeTruthy();
    for (const level of [2, 3, 4, 5]) {
      expect(screen.getByRole('button', { name: `Niveau ${level}, verrouillé` })).toBeTruthy();
    }
    expect(screen.getByLabelText('0 étoiles sur 15')).toBeTruthy();
  });

  it('shows the stars of each level and opens the next ones', async () => {
    renderLevels(new InMemoryProgressRepository({ a: gameProgress('a', { 1: 3, 2: 2, 3: 1 }) }));
    expect(await screen.findByLabelText('6 étoiles sur 15')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Niveau 3' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Niveau 4, verrouillé' })).toBeTruthy();
    expect(screen.getByLabelText('3 étoiles sur 3')).toBeTruthy();
    expect(screen.getByLabelText('2 étoiles sur 3')).toBeTruthy();
  });

  it('starts an open level and ignores locked ones', async () => {
    const { onSelectLevel } = renderLevels();
    fireEvent.click(await screen.findByRole('button', { name: 'Niveau 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Niveau 2, verrouillé' }));
    expect(onSelectLevel).toHaveBeenCalledTimes(1);
    expect(onSelectLevel).toHaveBeenCalledWith(1);
  });

  it('opens the next level as soon as a session is recorded', async () => {
    const { dependencies } = renderLevels();
    await screen.findByRole('button', { name: 'Niveau 2, verrouillé' });
    await act(() =>
      dependencies.progress.recordSession({ gameId: 'a', difficulty: 1, rounds: [{ correct: true, attempts: 1 }] }),
    );
    expect(await screen.findByRole('button', { name: 'Niveau 2' })).toBeTruthy();
  });

  it('reports unknown games and goes back', () => {
    const { onBack } = renderLevels(undefined, 'nope');
    expect(screen.getByText('Ce jeu n’existe pas.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retour' }));
    expect(onBack).toHaveBeenCalled();
  });
});
