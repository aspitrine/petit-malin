import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createTestGame } from '@/test/testUtils';

import { CATEGORIES } from '../domain/categories';
import type { Category } from '../domain/types';
import { CategoryCard } from './CategoryCard';
import { GameCard } from './GameCard';

describe('CategoryCard', () => {
  it.each(CATEGORIES.map((category): readonly [string, Category] => [category.id, category]))(
    'renders %s',
    (_, category) => {
      const onPress = vi.fn();
      render(<CategoryCard category={category} subtitle="2 jeux" onPress={onPress} />);
      expect(screen.getByText('2 jeux')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: category.title }));
      expect(onPress).toHaveBeenCalled();
    },
  );
});

describe('GameCard', () => {
  it('shows the cover, texts, stars and level', () => {
    const onPress = vi.fn();
    render(<GameCard game={createTestGame()} stars={7} maxStars={15} level={3} levels={5} onPress={onPress} />);
    expect(screen.getByTestId('picture-robot')).toBeTruthy();
    expect(screen.getByText('Un jeu pour les tests')).toBeTruthy();
    expect(screen.getByLabelText('7 étoiles sur 15')).toBeTruthy();
    expect(screen.getByText('Niveau 3 / 5')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Jeu test' }));
    expect(onPress).toHaveBeenCalled();
  });
});
