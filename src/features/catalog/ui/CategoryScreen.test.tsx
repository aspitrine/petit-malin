import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { gameProgress } from '@/test/progress';
import { createTestDependencies, createTestGame, renderWithDependencies } from '@/test/testUtils';

import { CategoryScreen } from './CategoryScreen';

const games = [
  createTestGame({ id: 'a', title: 'Jeu A' }),
  createTestGame({ id: 'b', title: 'Jeu B', category: 'sounds' }),
];

describe('CategoryScreen', () => {
  it('lists the games of the category with their best stars', async () => {
    const repository = new InMemoryProgressRepository({ a: gameProgress('a', { 1: 3, 2: 2 }, 3) });
    const { dependencies } = createTestDependencies({ games, repository });
    renderWithDependencies(<CategoryScreen categoryId="logic" onSelectGame={vi.fn()} onBack={vi.fn()} />, dependencies);
    expect(screen.getByText('Logique')).toBeTruthy();
    expect(await screen.findByText('Niveau 3 / 5')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Jeu A' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Jeu B' })).toBeNull();
    expect(await screen.findByLabelText('5 étoiles sur 15')).toBeTruthy();
  });

  it('refreshes the stars when a game is played on top of it', async () => {
    const { dependencies } = createTestDependencies({ games });
    renderWithDependencies(<CategoryScreen categoryId="logic" onSelectGame={vi.fn()} onBack={vi.fn()} />, dependencies);
    expect(await screen.findByLabelText('0 étoiles sur 15')).toBeTruthy();
    await act(() =>
      dependencies.progress.recordSession({ gameId: 'a', difficulty: 1, rounds: [{ correct: true, attempts: 1 }] }),
    );
    expect(await screen.findByLabelText('3 étoiles sur 15')).toBeTruthy();
    expect(screen.getByText('Niveau 2 / 5')).toBeTruthy();
  });

  it('opens a game and goes back', () => {
    const { dependencies } = createTestDependencies({ games });
    const onSelectGame = vi.fn();
    const onBack = vi.fn();
    renderWithDependencies(
      <CategoryScreen categoryId="logic" onSelectGame={onSelectGame} onBack={onBack} />,
      dependencies,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Jeu A' }));
    fireEvent.click(screen.getByRole('button', { name: 'Retour' }));
    expect(onSelectGame).toHaveBeenCalledWith('a');
    expect(onBack).toHaveBeenCalled();
  });

  it('only lists the games of the chosen school year', () => {
    const { dependencies } = createTestDependencies({ games });
    renderWithDependencies(
      <CategoryScreen categoryId="logic" grade="GS" onSelectGame={vi.fn()} onBack={vi.fn()} />,
      dependencies,
    );
    expect(screen.queryByRole('button', { name: 'Jeu A' })).toBeNull();
  });

  it('reports unknown categories', () => {
    const { dependencies } = createTestDependencies({ games });
    renderWithDependencies(<CategoryScreen categoryId="nope" onSelectGame={vi.fn()} onBack={vi.fn()} />, dependencies);
    expect(screen.getByText('Cette catégorie n’existe pas.')).toBeTruthy();
  });
});
