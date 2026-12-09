import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_GAMES } from '@/features/games';
import { PARKING_LEVELS } from '@/features/games/parking/parkingGame';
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
  it('shows 75 parking puzzles, replays completed ones, and advances the current level after a save', async () => {
    const repository = new InMemoryProgressRepository({
      parking: {
        ...gameProgress('parking'),
        fixedLevels: Object.fromEntries(PARKING_LEVELS.slice(0, 6).map((level) => [level.id, 1])),
      },
    });
    const { dependencies } = createTestDependencies({ games: DEFAULT_GAMES, repository });
    const onSelectLevel = vi.fn();
    renderWithDependencies(
      <LevelScreen gameId="parking" onSelectLevel={onSelectLevel} onBack={() => undefined} />,
      dependencies,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Jouer le niveau 7' }));
    expect(onSelectLevel).toHaveBeenLastCalledWith(7);
    fireEvent.click(screen.getByRole('button', { name: 'Niveau 1' }));
    expect(onSelectLevel).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole('button', { name: 'Niveau 8, verrouillé' }));
    expect(onSelectLevel).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: 'Niveau 75, verrouillé' })).toBeTruthy();
    expect(screen.getByTestId('screen-scroll')).toBeTruthy();
    expect(screen.getByLabelText('6 étoiles sur 225')).toBeTruthy();
    const seventh = PARKING_LEVELS[6];
    if (!seventh) throw new Error('Missing level 7');
    await act(() =>
      dependencies.progress.recordSession({
        gameId: 'parking',
        difficulty: 1,
        fixedLevel: { id: seventh.id, next: 8 },
        rounds: [{ correct: true, attempts: 3 }],
      }),
    );
    expect(await screen.findByRole('button', { name: 'Jouer le niveau 8' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Niveau 8' })).toBeTruthy();
  });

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
