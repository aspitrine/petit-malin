import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { DependenciesProvider } from '@/core/DependenciesContext';
import type { Difficulty } from '@/features/exercises/domain/types';
import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { choiceExercise, createTestDependencies, createTestGame } from '@/test/testUtils';

import { spokenInstruction } from '../domain/speech';
import { useGameSession } from './useGameSession';

function setup(options: Parameters<typeof createTestDependencies>[0] = {}, level: Difficulty = 1) {
  const test = createTestDependencies(options);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <DependenciesProvider value={test.dependencies}>{children}</DependenciesProvider>
  );
  return { ...test, hook: renderHook(() => useGameSession('test-game', level), { wrapper }) };
}

/** A game whose questions come from `instructionOf(call)`, each about a new subject. */
function gameAsking(instructionOf: (call: number) => string) {
  let call = 0;
  return createTestGame({
    generator: {
      generate: () => {
        call += 1;
        return choiceExercise({ instruction: instructionOf(call), subject: `question ${call}` });
      },
    },
  });
}

function playRound(hook: ReturnType<typeof setup>['hook']) {
  act(() => hook.result.current.answer({ kind: 'choice', optionId: 'a' }));
  act(() => hook.result.current.next());
}

describe('reading the instructions', () => {
  it('reads once an instruction that every question of the game repeats', () => {
    const { hook, speech } = setup({ games: [gameAsking(() => 'Range les objets.')] });
    playRound(hook);
    expect(speech.speak.mock.calls.filter(([text]) => text === 'Range les objets.')).toHaveLength(1);
  });

  it('reads again a question that only happens to repeat the previous one', () => {
    // The session draws the same question twice; the game itself asks for other clothes too.
    const game = gameAsking((call) => (call <= 2 || call % 2 === 0 ? 'Mets le bonnet.' : 'Mets les bottes.'));
    const { hook, speech } = setup({ games: [game] });
    playRound(hook);
    expect(speech.speak.mock.calls.filter(([text]) => text === 'Mets le bonnet.')).toHaveLength(2);
  });

  it('reads only what follows the opening the whole game shares', () => {
    const game = gameAsking((call) => `Complète la conversion. ${call} m en cm.`);
    const { hook, speech } = setup({ games: [game] });
    playRound(hook);
    expect(speech.speak).toHaveBeenCalledWith('Complète la conversion. 1 m en cm.');
    expect(speech.speak).toHaveBeenCalledWith('2 m en cm.');
  });
});

describe('useGameSession', () => {
  it('starts playing right away at the chosen level and reads the instruction', () => {
    const { hook, dependencies, speech } = setup({}, 4);
    expect(hook.result.current.phase).toBe('playing');
    expect(hook.result.current.session.difficulty).toBe(4);
    expect(speech.speak).toHaveBeenCalledWith(spokenInstruction(hook.result.current.session.exercise));
    expect(dependencies.progress).toBeDefined();
  });

  it('is "saving" while the result is being recorded', async () => {
    const repository = new InMemoryProgressRepository();
    let release: () => void = () => undefined;
    vi.spyOn(repository, 'save').mockImplementation(() => new Promise<void>((resolve) => (release = resolve)));
    const { hook } = setup({ repository, roundsPerSession: 1 });
    await waitFor(() => expect(hook.result.current.phase).toBe('playing'));
    act(() => hook.result.current.answer({ kind: 'choice', optionId: 'a' }));
    act(() => hook.result.current.next());
    await waitFor(() => expect(hook.result.current.phase).toBe('saving'));
    await act(async () => release());
    await waitFor(() => expect(hook.result.current.phase).toBe('finished'));
  });

  it('saves as soon as the last round is answered, even if the child leaves right away', async () => {
    const { hook, dependencies, repository } = setup({ roundsPerSession: 1 });
    const record = vi.spyOn(dependencies.progress, 'recordSession');
    await waitFor(() => expect(hook.result.current.phase).toBe('playing'));
    act(() => hook.result.current.answer({ kind: 'choice', optionId: 'a' }));
    expect(hook.result.current.phase).toBe('playing');
    hook.unmount();
    expect(record).toHaveBeenCalledTimes(1);
    await waitFor(async () => expect((await repository.load())['test-game']?.plays).toBe(1));
  });

  it('records the session only once', async () => {
    const { hook, dependencies } = setup({ roundsPerSession: 1 });
    const record = vi.spyOn(dependencies.progress, 'recordSession');
    await waitFor(() => expect(hook.result.current.phase).toBe('playing'));
    act(() => hook.result.current.answer({ kind: 'choice', optionId: 'a' }));
    act(() => hook.result.current.next());
    await waitFor(() => expect(hook.result.current.phase).toBe('finished'));
    hook.rerender();
    expect(record).toHaveBeenCalledTimes(1);
  });

  it('does not read the same instruction again on the next question', () => {
    const game = createTestGame({ generator: { generate: () => choiceExercise({ instruction: 'Choisis.' }) } });
    const { hook, speech } = setup({ games: [game] });
    act(() => hook.result.current.answer({ kind: 'choice', optionId: 'a' }));
    speech.speak.mockClear();
    act(() => hook.result.current.next());
    expect(speech.speak).not.toHaveBeenCalled();
    act(() => hook.result.current.repeatInstruction());
    expect(speech.speak).toHaveBeenCalledWith('Choisis.');
  });

  it('repeats the instruction on demand', () => {
    const { hook, speech } = setup();
    speech.speak.mockClear();
    act(() => hook.result.current.repeatInstruction());
    expect(speech.speak).toHaveBeenCalledWith(spokenInstruction(hook.result.current.session.exercise));
  });

  it('stops speaking when unmounted', () => {
    const { hook, speech } = setup();
    hook.unmount();
    expect(speech.stop).toHaveBeenCalled();
  });

  it('ignores a save result after unmount', async () => {
    const repository = new InMemoryProgressRepository();
    let release: () => void = () => undefined;
    const save = vi.spyOn(repository, 'save');
    const { hook, speech } = setup({ repository, roundsPerSession: 1 });
    await waitFor(() => expect(hook.result.current.phase).toBe('playing'));

    save.mockImplementationOnce(() => new Promise<void>((resolve) => (release = resolve)));
    act(() => hook.result.current.answer({ kind: 'choice', optionId: 'a' }));
    act(() => hook.result.current.next());
    await waitFor(() => expect(save).toHaveBeenCalled());
    speech.speak.mockClear();
    hook.unmount();
    await act(async () => release());
    expect(speech.speak).not.toHaveBeenCalled();
  });

  it('ignores a save failure after unmount', async () => {
    const repository = new InMemoryProgressRepository();
    let reject: (error: Error) => void = () => undefined;
    const save = vi.spyOn(repository, 'save');
    const { hook } = setup({ repository, roundsPerSession: 1 });
    await waitFor(() => expect(hook.result.current.phase).toBe('playing'));
    save.mockImplementationOnce(() => new Promise<void>((_, fail) => (reject = fail)));
    act(() => hook.result.current.answer({ kind: 'choice', optionId: 'a' }));
    act(() => hook.result.current.next());
    await waitFor(() => expect(save).toHaveBeenCalled());
    hook.unmount();
    await act(async () => reject(new Error('late')));
    expect(hook.result.current.phase).toBe('saving');
  });
});
