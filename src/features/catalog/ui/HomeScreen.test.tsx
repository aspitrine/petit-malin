import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { gameProgress } from '@/test/progress';
import { createTestDependencies, createTestGame, renderWithDependencies } from '@/test/testUtils';

import { HomeScreen } from './HomeScreen';

describe('HomeScreen', () => {
  it('groups the active profile and parent access in the top-right menu', () => {
    const { dependencies } = createTestDependencies();
    const onOpenProfiles = vi.fn();
    const onOpenParents = vi.fn();
    renderWithDependencies(
      <HomeScreen onSelectCategory={vi.fn()} onOpenParents={onOpenParents} onOpenProfiles={onOpenProfiles} />,
      dependencies,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Profil : Enfant 1' }));
    expect(screen.getByRole('dialog', { name: 'Profil et espace parents' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Changer d’enfant' }));
    expect(onOpenProfiles).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Profil : Enfant 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Espace parents' }));
    expect(onOpenParents).toHaveBeenCalledOnce();
  });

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

  it('filters categories by school year and keeps the year when opening one', () => {
    const { dependencies } = createTestDependencies({ games });
    const onSelectCategory = vi.fn();
    renderWithDependencies(<HomeScreen onSelectCategory={onSelectCategory} onOpenParents={vi.fn()} />, dependencies);
    expect(screen.getByRole('radio', { name: 'Toutes les classes' }).getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByRole('radio', { name: 'Classe de CM2' }));
    expect(screen.getByRole('radio', { name: 'Classe de CM2' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.queryByRole('button', { name: 'Sons' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Logique' }));
    expect(onSelectCategory).toHaveBeenCalledWith('logic', 'CM2');
    fireEvent.click(screen.getByRole('radio', { name: 'Toutes les classes' }));
    expect(screen.getByRole('button', { name: 'Sons' })).toBeTruthy();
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
    expect(onSelectCategory).toHaveBeenCalledWith('sounds', undefined);
    expect(onOpenParents).toHaveBeenCalled();
  });
});
