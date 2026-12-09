import { act, fireEvent, render, screen } from '@testing-library/react';
import { AccessibilityInfo } from 'react-native';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { press, tick, disabled } from '@/test/logicUi';

import type { EventsExercise } from '../domain/types';
import { EventsExerciseView } from './EventsExerciseView';

const exercise: EventsExercise = {
  kind: 'events',
  instruction: 'Programme',
  actors: ['cat', 'dog'],
  actions: ['saute', 'danse'],
  maxRules: 1,
  goals: [
    { touch: 'cat', effects: [{ actor: 'dog', action: 'danse' }] },
    { touch: 'dog', effects: [] },
  ],
  solution: [{ trigger: { actor: 'cat', action: null }, effect: { actor: 'dog', action: 'danse' } }],
};
beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
});
afterEach(() => vi.useRealTimers());

async function setup(input: EventsExercise = exercise) {
  const answer = vi.fn();
  await act(async () => {
    render(<EventsExerciseView exercise={input} status="answering" onAnswer={answer} />);
  });
  return answer;
}

function build() {
  press('Déclencheur règle 1');
  press('Quand on touche le chat');
  press('Réaction règle 1');
  press('le chien danse');
}

describe('event workshop', () => {
  it('requires constructing a program, allows a free experiment and validates all missions after playback', async () => {
    const answer = await setup();
    expect(disabled('Tester toutes les missions')).toBe(true);
    build();
    expect(disabled('Tester toutes les missions')).toBe(false);
    press('Toucher le chat');
    expect(disabled('Déclencheur règle 1')).toBe(true);
    tick();
    expect(screen.getByTestId('event-rule-active')).toBeTruthy();
    expect(screen.getByTestId('event-execution').textContent).toBe('1. le chien danse');
    tick(3);
    expect(answer).not.toHaveBeenCalled();
    expect(screen.getByText('Mission réussie !')).toBeTruthy();
    press('Tester toutes les missions');
    tick(5);
    expect(answer).not.toHaveBeenCalled();
    tick();
    expect(answer).toHaveBeenCalledExactlyOnceWith({ kind: 'events', rules: exercise.solution });
  });

  it('allows correcting a program and removing and adding rules without exposing the solution', async () => {
    await setup();
    press('Déclencheur règle 1');
    fireEvent.keyUp(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    build();
    press('Supprimer règle 1');
    expect(disabled('Tester toutes les missions')).toBe(true);
    press('Ajouter une règle');
    expect(screen.getByText('Événement ?')).toBeTruthy();
    expect(screen.getByText('Réaction ?')).toBeTruthy();
    expect(disabled('Ajouter une règle')).toBe(true);
    press('Déclencheur règle 1');
    press('Quand on touche le chien');
    press('Réaction règle 1');
    press('le chien danse');
    press('Toucher le chat');
    tick(2);
    expect(screen.getByText('Personne ne réagit. Vérifie tes déclencheurs.')).toBeTruthy();
    press('Toucher le chien');
    tick(3);
    expect(screen.getByText('Ces réactions ne correspondent pas à la mission. Modifie tes règles.')).toBeTruthy();
  });

  it('offers action events for chains and stops a cyclic program', async () => {
    const chain: EventsExercise = {
      ...exercise,
      maxRules: 2,
      goals: [
        {
          touch: 'cat',
          effects: [
            { actor: 'dog', action: 'danse' },
            { actor: 'cat', action: 'saute' },
          ],
        },
      ],
    };
    await setup(chain);
    build();
    press('Ajouter une règle');
    press('Déclencheur règle 2');
    press('Quand le chien danse');
    press('Réaction règle 2');
    press('le chien danse');
    press('Toucher le chat');
    tick(14);
    expect(screen.getByText('Une boucle sans fin ! Change le déclencheur d’une règle.')).toBeTruthy();
  });

  it('cancels playback when unmounted', async () => {
    const answer = vi.fn();
    let unmount: () => void = () => undefined;
    await act(async () => {
      const view = render(<EventsExerciseView exercise={exercise} status="answering" onAnswer={answer} />);
      unmount = view.unmount;
    });
    build();
    press('Tester toutes les missions');
    unmount();
    tick(8);
    expect(answer).not.toHaveBeenCalled();
  });
});
