import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { AccessibilityInfo } from 'react-native';
import { describe, expect, it, vi } from 'vitest';

import { textOption } from '@/features/exercises/domain/choice';
import { DEFAULT_GAMES } from '@/features/games';
import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { text } from '@/shared/visual/visual';
import { gameProgress } from '@/test/progress';
import { choiceExercise, createTestDependencies, createTestGame, renderWithDependencies } from '@/test/testUtils';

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
  const fixedLevels = Array.from(
    { length: 7 },
    (_, index) =>
      ({
        id: `puzzle-${index + 1}`,
        difficulty: 1,
        exercise: choiceExercise({ instruction: `Défi fixe ${index + 1}` }),
      }) satisfies NonNullable<ReturnType<typeof createTestGame>['fixedLevels']>[number],
  );
  const fixedGame = createTestGame({ fixedLevels });

  it('plays one fixed puzzle beyond level five, opens the next after retries and replays the same board', async () => {
    const repository = new InMemoryProgressRepository({
      'test-game': {
        ...gameProgress('test-game'),
        fixedLevels: Object.fromEntries(fixedLevels.slice(0, 5).map((level) => [level.id, 3])),
      },
    });
    const { onPlayLevel } = renderGame({ games: [fixedGame], repository }, { level: 6 });
    expect(await screen.findByText('Défi fixe 6')).toBeTruthy();
    expect(screen.queryByText('1 / 5')).toBeNull();
    for (let attempt = 0; attempt < 3; attempt++) {
      press('réponse B');
      press('Réessayer');
    }
    expect(screen.getByText('Défi fixe 6')).toBeTruthy();
    press('réponse A');
    await waitFor(async () => expect((await repository.load())['test-game']?.fixedLevels?.['puzzle-6']).toBe(1));
    press('Continuer');
    expect(await screen.findByText('Niveau 7 débloqué !')).toBeTruthy();
    expect(screen.queryByText(/Gagne 2 étoiles/)).toBeNull();
    press('Niveau suivant');
    expect(onPlayLevel).toHaveBeenCalledWith(7);
    press('Rejouer');
    expect(await screen.findByText('Défi fixe 6')).toBeTruthy();
  });

  it('blocks a direct link to a locked puzzle', async () => {
    const { onExit } = renderGame({ games: [fixedGame] }, { level: 6 });
    expect(await screen.findByText('Termine les niveaux précédents pour ouvrir ce niveau.')).toBeTruthy();
    expect(screen.queryByText('Défi fixe 6')).toBeNull();
    press('Choisir un niveau');
    expect(onExit).toHaveBeenCalled();
  });

  it('reports an invalid puzzle number', () => {
    renderGame({ games: [fixedGame] }, { level: 8 });
    expect(screen.getByText('Ce niveau n’existe pas.')).toBeTruthy();
  });

  it('finishes the last fixed puzzle without proposing another level', async () => {
    const repository = new InMemoryProgressRepository({
      'test-game': {
        ...gameProgress('test-game'),
        fixedLevels: Object.fromEntries(fixedLevels.map((level) => [level.id, 3])),
      },
    });
    renderGame({ games: [fixedGame], repository }, { level: 7 });
    await screen.findByText('Défi fixe 7');
    press('réponse A');
    press('Continuer');
    expect(await screen.findByRole('button', { name: 'Rejouer' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Niveau suivant' })).toBeNull();
  });

  it('opens a short lesson above the board and resumes the same unfinished move', async () => {
    // JSDOM has no CSS animation-end events; use the supported reduced-motion mode.
    vi.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    await act(async () => {
      renderGame({ games: DEFAULT_GAMES }, { gameId: 'train-sort' });
    });
    const wagon = screen.getAllByRole('button', { name: /^Wagon / })[0];
    if (!wagon) throw new Error('Missing train wagon');
    fireEvent.click(wagon);
    expect(wagon.getAttribute('aria-pressed')).toBe('true');
    const instruction = screen.getByText(/Où va le wagon/).textContent;
    press('Aide');
    const help = screen.getByRole('dialog', { name: 'Aide' });
    expect(within(help).getByText('Ranger du plus petit au plus grand')).toBeTruthy();
    expect(within(help).getByRole('button', { name: 'Voir un exercice corrigé' })).toBeTruthy();
    expect(
      within(screen.getByTestId('screen-content')).queryByRole('button', { name: 'Voir un exercice corrigé' }),
    ).toBeNull();
    press('Voir un exercice corrigé');
    expect(within(help).getByText('Exemple corrigé')).toBeTruthy();
    expect(within(help).getByTestId('exercise-example')).toBeTruthy();
    expect(screen.queryByText('Bravo !')).toBeNull();
    expect(wagon.getAttribute('aria-pressed')).toBe('true');
    press('Retour aux règles');
    expect(within(help).getByRole('button', { name: 'Voir un exercice corrigé' })).toBeTruthy();
    press('Reprendre le jeu');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(wagon.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText(/Où va le wagon/).textContent).toBe(instruction);
    press('Aide');
    press('Fermer l’aide');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('shows a focused lesson for the selected level', () => {
    renderGame({ games: DEFAULT_GAMES }, { gameId: 'conjugation', level: 3 });
    press('Aide');
    expect(within(screen.getByRole('dialog', { name: 'Aide' })).getAllByText('Le futur')).toHaveLength(2);
  });

  it('teaches the whole lesson but hides the examples that answer the current question', () => {
    const question = choiceExercise({
      instruction: 'Quel est le pluriel ?',
      prompt: [text('un journal')],
      options: [textOption('journaux'), textOption('journals')],
      correctOptionId: 'journaux',
    });
    renderGame(
      { games: [createTestGame({ id: 'tricky-plurals', generator: { generate: () => question } })] },
      { gameId: 'tricky-plurals' },
    );
    press('Aide');
    const help = within(screen.getByRole('dialog', { name: 'Aide' }));
    expect(help.getByText('Le cours')).toBeTruthy();
    expect(help.getByText('Les noms en -al')).toBeTruthy();
    expect(help.getByText('un animal → des animaux')).toBeTruthy();
    expect(help.queryByText('un journal → des journaux')).toBeNull();
  });

  it('does not offer help without a lesson', () => {
    renderGame();
    expect(screen.queryByRole('button', { name: 'Aide' })).toBeNull();
  });

  it('dismisses retry feedback with the system close request and keeps the round', async () => {
    vi.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    await act(async () => {
      renderGame();
    });
    press('réponse B');
    expect(screen.getByRole('dialog', { name: 'Résultat de la manche' })).toBeTruthy();
    fireEvent.keyUp(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Question 1')).toBeTruthy();
    press('réponse A');
    expect(screen.getByText('Bravo !')).toBeTruthy();
  });

  it('opens round feedback above the board without inserting it into the fitted page', () => {
    renderGame();
    press('réponse A');
    expect(within(screen.getByTestId('screen-content')).queryByText('Bravo !')).toBeNull();
    expect(screen.getByRole('dialog', { name: 'Résultat de la manche' })).toBeTruthy();
  });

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
    press('Réessayer');
    press('réponse B');
    expect(screen.getByText(/bonne réponse/)).toBeTruthy();
    press('Continuer');

    // 1 success out of 2 rounds: finishing still earns a star, but not enough to open level 2.
    expect(await screen.findByLabelText('1 étoile sur 3')).toBeTruthy();
    expect(screen.getByText("Bravo d'avoir terminé ! On continue à s'entraîner ?")).toBeTruthy();
    expect(screen.getByText('Gagne 2 étoiles pour ouvrir le niveau 2.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Niveau suivant' })).toBeNull();
    expect((await repository.load())['test-game']).toEqual(gameProgress('test-game', { 1: 1 }, 1));
    await waitFor(() =>
      expect(speech.speak).toHaveBeenLastCalledWith("Bravo d'avoir terminé ! On continue à s'entraîner ?"),
    );

    press('Rejouer');
    expect(await screen.findByText('Question 3')).toBeTruthy();
  });

  it('opens the correction inside the result dialog without changing the board', () => {
    renderGame();
    press('réponse B');
    press('Réessayer');
    press('réponse B');
    press('Voir la correction');
    expect(
      within(screen.getByRole('dialog', { name: 'Résultat de la manche' })).getByTestId('option-a-right'),
    ).toBeTruthy();
    expect(within(screen.getByTestId('screen-content')).queryByTestId('option-a-right')).toBeNull();
  });

  it('celebrates a run of rounds won at the first attempt', async () => {
    renderGame({ roundsPerSession: 3 });
    press('réponse A');
    expect(screen.getByTestId('confetti')).toBeTruthy();
    expect(screen.queryByTestId('streak')).toBeNull();
    press('Continuer');
    await screen.findByText('Question 2');
    press('réponse A');
    expect(screen.getByText('2 bonnes réponses d’affilée !')).toBeTruthy();
    expect(screen.getByLabelText('Série de 2')).toBeTruthy();
    press('Continuer');
    await screen.findByText('Question 3');
    press('réponse B');
    expect(screen.queryByTestId('confetti')).toBeNull();
    expect(screen.getByLabelText('Série de 2')).toBeTruthy();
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
    press('Réessayer');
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
