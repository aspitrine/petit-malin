import { fireEvent, screen, within } from '@testing-library/react';
import * as ReactNative from 'react-native';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { gameProgress } from '@/test/progress';
import { createTestDependencies, createTestGame, renderWithDependencies } from '@/test/testUtils';

import { InMemoryProgressRepository } from '../infrastructure/InMemoryProgressRepository';
import { ParentsScreen } from './ParentsScreen';

const games = [createTestGame({ id: 'a', title: 'Jeu A' }), createTestGame({ id: 'b', title: 'Jeu B' })];
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

function setup() {
  const repository = new InMemoryProgressRepository({ a: gameProgress('a', { 1: 3 }, 4) });
  const { dependencies } = createTestDependencies({ games, repository });
  const onBack = vi.fn();
  renderWithDependencies(<ParentsScreen onBack={onBack} />, dependencies);
  return { repository, onBack };
}

describe('ParentsScreen', () => {
  beforeEach(() => {
    vi.spyOn(ReactNative, 'useWindowDimensions').mockReturnValue({ width: 820, height: 1180, scale: 1, fontScale: 1 });
  });

  it('lets parents reach every game on a small screen using pages', async () => {
    vi.spyOn(ReactNative, 'useWindowDimensions').mockReturnValue({ width: 390, height: 520, scale: 1, fontScale: 1 });
    setup();
    await screen.findByText('Total : 3 étoiles');
    expect(screen.getByText('Page 1 / 2')).toBeTruthy();
    expect(screen.queryByTestId('parent-row-b')).toBeNull();
    expect(screen.getByRole('button', { name: 'Page précédente' }).getAttribute('aria-disabled')).toBe('true');
    press('Page suivante');
    expect(screen.getByTestId('parent-row-b')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Page suivante' }).getAttribute('aria-disabled')).toBe('true');
    press('Réinitialiser la progression');
    expect(screen.getByRole('button', { name: 'Oui, effacer' })).toBeTruthy();
    press('Annuler');
    press('Page précédente');
    expect(screen.getByTestId('parent-row-a')).toBeTruthy();
  });
  it('shows progress for every game', async () => {
    setup();
    expect(await screen.findByText('Total : 3 étoiles')).toBeTruthy();
    expect(within(screen.getByTestId('parent-row-a')).getByText('Niveau 2 / 5 · 4 parties')).toBeTruthy();
    expect(within(screen.getByTestId('parent-row-b')).getByText('Niveau 1 / 5 · 0 partie')).toBeTruthy();
  });

  it('asks for confirmation before resetting, and can cancel', async () => {
    const { repository } = setup();
    await screen.findByText('Total : 3 étoiles');
    press('Réinitialiser la progression');
    expect(screen.getByText('Effacer toute la progression ?')).toBeTruthy();
    press('Annuler');
    expect(screen.queryByText('Effacer toute la progression ?')).toBeNull();
    expect(Object.keys(await repository.load())).toEqual(['a']);
  });

  it('resets progress after confirmation', async () => {
    const { repository } = setup();
    await screen.findByText('Total : 3 étoiles');
    press('Réinitialiser la progression');
    press('Oui, effacer');
    expect(await screen.findByText('Total : 0 étoiles')).toBeTruthy();
    expect(await repository.load()).toEqual({});
  });

  it('goes back', () => {
    const { onBack } = setup();
    press('Retour');
    expect(onBack).toHaveBeenCalled();
  });
});
