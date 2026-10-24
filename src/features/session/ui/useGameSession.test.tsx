import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { DependenciesProvider } from '@/core/DependenciesContext';
import type { Difficulty } from '@/features/exercises/domain/types';
import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { choiceExercise, createTestDependencies, createTestGame } from '@/test/testUtils';

import { newSpeech, spokenInstruction, useGameSession } from './useGameSession';

function setup(options: Parameters<typeof createTestDependencies>[0] = {}, level: Difficulty = 1) {
  const test = createTestDependencies(options);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <DependenciesProvider value={test.dependencies}>{children}</DependenciesProvider>
  );
  return { ...test, hook: renderHook(() => useGameSession('test-game', level), { wrapper }) };
}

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

describe('spokenInstruction', () => {
  it('reads the instruction by default', () => {
    expect(spokenInstruction(choiceExercise({ instruction: 'Lis-moi' }))).toBe('Lis-moi');
  });

  it('prefers the dedicated speech text', () => {
    expect(spokenInstruction(choiceExercise({ instruction: 'Écoute', speech: 'Écris chat' }))).toBe('Écris chat');
  });
});

describe('newSpeech', () => {
  it('reads the whole text for the first question', () => {
    expect(newSpeech(null, 'Compte les pommes.')).toBe('Compte les pommes.');
  });

  it('stays silent when the instruction did not change', () => {
    expect(newSpeech('Compte les pommes.', 'Compte les pommes.')).toBe('');
  });

  it('reads only the sentences that changed', () => {
    expect(newSpeech('Complète la conversion. 3 m en cm.', 'Complète la conversion. 2 km en m.')).toBe('2 km en m.');
  });

  it('reads everything when the opening differs', () => {
    expect(newSpeech('Écris le mot : chat. Je répète : chat.', 'Écris le mot : chien. Je répète : chien.')).toBe(
      'Écris le mot : chien. Je répète : chien.',
    );
  });
});
