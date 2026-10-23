import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { gameProgress } from '@/test/progress';
import { createTestDependencies, createTestGame, renderWithDependencies } from '@/test/testUtils';

import { HomeScreen } from './HomeScreen';

describe('HomeScreen', () => {
  const games = [
    createTestGame({ id: 'a', category: 'logic' }),
    createTestGame({ id: 'b', category: 'logic' }),
    createTestGame({ id: 'c', category: 'sounds' }),
  ];

  it('lists playable categories with their number of games', () => {
    const { dependencies } = createTestDependencies({ games });
    renderWithDependencies(<HomeScreen onSelectCategory={vi.fn()} onOpenParents={vi.fn()} />, dependencies);
    expect(screen.getByRole('button', { name: 'Logique' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sons' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Écriture' })).toBeNull();
    expect(screen.getByText('2 jeux')).toBeTruthy();
    expect(screen.getByText('1 jeu')).toBeTruthy();
  });

  it('shows the total of stars once loaded', async () => {
    const repository = new InMemoryProgressRepository({ a: gameProgress('a', { 1: 3 }, 1) });
    const { dependencies } = createTestDependencies({ games, repository });
    renderWithDependencies(<HomeScreen onSelectCategory={vi.fn()} onOpenParents={vi.fn()} />, dependencies);
    expect(await screen.findByText('3')).toBeTruthy();
  });

  it('navigates to a category and to the parents area', () => {
    const { dependencies } = createTestDependencies({ games });
    const onSelectCategory = vi.fn();
    const onOpenParents = vi.fn();
    renderWithDependencies(
      <HomeScreen onSelectCategory={onSelectCategory} onOpenParents={onOpenParents} />,
      dependencies,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Sons' }));
    fireEvent.click(screen.getByRole('button', { name: 'Espace parents' }));
    expect(onSelectCategory).toHaveBeenCalledWith('sounds');
    expect(onOpenParents).toHaveBeenCalled();
  });
});
