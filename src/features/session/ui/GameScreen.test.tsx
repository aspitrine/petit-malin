import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { gameProgress } from '@/test/progress';
import { createTestDependencies, renderWithDependencies } from '@/test/testUtils';

import { GameScreen } from './GameScreen';

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

function renderGame(
  options: Parameters<typeof createTestDependencies>[0] = {},
  props: Partial<ComponentProps<typeof GameScreen>> = {},
) {
  const test = createTestDependencies(options);
  const onExit = vi.fn();
  const onPlayLevel = vi.fn();
  const view = renderWithDependencies(
    <GameScreen gameId="test-game" level={1} onExit={onExit} onPlayLevel={onPlayLevel} {...props} />,
    test.dependencies,
  );
  return { ...test, ...view, onExit, onPlayLevel };
}

describe('GameScreen', () => {
  it('reports unknown games', () => {
    const { onExit } = renderGame({}, { gameId: 'nope' });
    expect(screen.getByText('Ce jeu n’existe pas.')).toBeTruthy();
    press('Retour');
    expect(onExit).toHaveBeenCalled();
  });

  it('starts at the chosen level and reads the first instruction aloud', () => {
    const { speech } = renderGame({}, { level: 3 });
    expect(screen.getByText('Jeu test · Niveau 3')).toBeTruthy();
    expect(screen.getByText('Question 1')).toBeTruthy();
    expect(speech.speak).toHaveBeenCalledWith('Question 1');
  });

  it('plays a full session, saves progress and offers to replay', async () => {
    const { speech, repository } = renderGame({ roundsPerSession: 2 });

    press('réponse A');
    expect(screen.getByText('Bravo !')).toBeTruthy();
    expect(speech.speak).toHaveBeenCalledWith('Bravo !');
    press('Continuer');

    await screen.findByText('Question 2');
    press('réponse B');
    expect(screen.getByText(/Essaie encore/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Continuer' })).toBeNull();
    press('réponse B');
    expect(screen.getByText(/bonne réponse/)).toBeTruthy();
    press('Continuer');

    // 1 success out of 2 rounds: finishing still earns a star, but not enough to open level 2.
    expect(await screen.findByLabelText('1 étoile sur 3')).toBeTruthy();
    expect(screen.getByText("Bravo d'avoir terminé ! On continue à s'entraîner ?")).toBeTruthy();
    expect(screen.getByText('Gagne 2 étoiles pour ouvrir le niveau 2.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Niveau suivant' })).toBeNull();
    expect((await repository.load())['test-game']).toEqual(gameProgress('test-game', { 1: 1 }, 1));
    expect(speech.speak).toHaveBeenLastCalledWith("Bravo d'avoir terminé ! On continue à s'entraîner ?");

    press('Rejouer');
    expect(await screen.findByText('Question 3')).toBeTruthy();
  });

  it('unlocks and offers the next level after a good session', async () => {
    const { onPlayLevel } = renderGame({ roundsPerSession: 1 });
    press('réponse A');
    press('Continuer');
    expect(await screen.findByText('Niveau 2 débloqué !')).toBeTruthy();
    press('Niveau suivant');
    expect(onPlayLevel).toHaveBeenCalledWith(2);
  });

  it('offers the next level when it was already open', async () => {
    const repository = new InMemoryProgressRepository({ 'test-game': gameProgress('test-game', { 1: 3 }) });
    renderGame({ repository, roundsPerSession: 2 });
    press('réponse B');
    press('réponse B');
    press('Continuer');
    await screen.findByText('Question 2');
    press('réponse A');
    press('Continuer');
    expect(await screen.findByRole('button', { name: 'Niveau suivant' })).toBeTruthy();
    expect(screen.queryByText(/débloqué/)).toBeNull();
  });

  it('has no next level after the last one', async () => {
    renderGame({ roundsPerSession: 1 }, { level: 5 });
    press('réponse A');
    press('Continuer');
    await screen.findByLabelText('3 étoiles sur 3');
    expect(screen.queryByRole('button', { name: 'Niveau suivant' })).toBeNull();
    expect(screen.queryByText(/pour ouvrir/)).toBeNull();
  });

  it('repeats the instruction on demand', () => {
    const { speech } = renderGame();
    press('Répéter la consigne');
    expect(speech.speak).toHaveBeenCalledWith('Question 1');
  });

  it('lets the child go back to the levels from the summary', async () => {
    const { onExit } = renderGame({ roundsPerSession: 1 });
    press('réponse A');
    press('Continuer');
    await screen.findByLabelText('3 étoiles sur 3');
    press('Choisir un niveau');
    expect(onExit).toHaveBeenCalled();
  });

  it('shows a loader while the result is being saved', async () => {
    const repository = new InMemoryProgressRepository();
    let release: () => void = () => undefined;
    const save = vi
      .spyOn(repository, 'save')
      .mockImplementation(() => new Promise<void>((resolve) => (release = resolve)));
    renderGame({ repository, roundsPerSession: 1 });
    press('réponse A');
    press('Continuer');
    expect(screen.getByTestId('loading')).toBeTruthy();
    await waitFor(() => expect(save).toHaveBeenCalled());
    await act(async () => release());
    expect(await screen.findByLabelText('3 étoiles sur 3')).toBeTruthy();
  });

  it('shows an error when progress cannot be saved, and retries', async () => {
    const repository = new InMemoryProgressRepository();
    vi.spyOn(repository, 'save').mockRejectedValueOnce(new Error('boom'));
    renderGame({ repository, roundsPerSession: 1 });
    press('réponse A');
    expect(await screen.findByText(/petit souci/)).toBeTruthy();
    press('Réessayer');
    expect(await screen.findByText('Question 2')).toBeTruthy();
  });

  it('stops speaking when leaving the screen', () => {
    const { speech, unmount } = renderGame();
    unmount();
    expect(speech.stop).toHaveBeenCalled();
  });
});
