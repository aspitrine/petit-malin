import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { debugExercise } from '@/test/logicExercises';
import { disabled, press, tick } from '@/test/logicUi';

import { DebugExerciseView } from './DebugExerciseView';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

/** Arrow 2 goes down into the rock: three quarter turns make it point right. */
function repair() {
  press('Flèche 2 : Bas');
  press('Flèche 2 : Gauche');
  press('Flèche 2 : Haut');
}

describe('DebugExerciseView', () => {
  it('shows the bug without answering, then tests the repaired arrow', () => {
    const answer = vi.fn();
    render(<DebugExerciseView exercise={debugExercise} status="answering" onAnswer={answer} />);
    expect(disabled('Tester')).toBe(true);
    press('Observer le bug');
    expect(screen.getByTestId('robot-at-0-0')).toBeTruthy();
    tick();
    expect(screen.getByTestId('robot-at-1-0')).toBeTruthy();
    tick();
    expect(screen.getByText('Bloqué ! Touche la flèche fausse pour la tourner.')).toBeTruthy();
    expect(answer).not.toHaveBeenCalled();
    repair();
    expect(screen.getByRole('button', { name: 'Flèche 2 : Droite' })).toBeTruthy();
    press('Tester');
    tick(2);
    expect(answer).not.toHaveBeenCalled();
    tick();
    expect(answer).toHaveBeenCalledExactlyOnceWith({ kind: 'debug', program: ['right', 'right'] });
    expect(screen.getByText('Le robot a rejoint l’étoile !')).toBeTruthy();
  });
  it('changes a single arrow at a time, and turning it back disables the test', () => {
    const answer = vi.fn();
    render(<DebugExerciseView exercise={debugExercise} status="retry" onAnswer={answer} />);
    press('Flèche 1 : Droite');
    expect(disabled('Tester')).toBe(false);
    press('Flèche 2 : Bas');
    expect(screen.getByRole('button', { name: 'Flèche 1 : Droite' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Flèche 2 : Gauche' })).toBeTruthy();
    press('Tester');
    tick(3);
    expect(answer).toHaveBeenCalledWith({ kind: 'debug', program: ['right', 'left'] });
    press('Flèche 2 : Gauche');
    press('Flèche 2 : Haut');
    press('Flèche 2 : Droite');
    expect(disabled('Tester')).toBe(true);
  });
  it('shows the repaired program and replays it with editing locked', () => {
    const answer = vi.fn();
    render(<DebugExerciseView exercise={debugExercise} status="revealed" onAnswer={answer} />);
    expect(screen.getByText('Le robot a rejoint l’étoile !')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Flèche 2 : Droite' })).toBeTruthy();
    expect(disabled('Flèche 1 : Droite')).toBe(true);
    press('Voir la solution');
    tick(3);
    expect(answer).not.toHaveBeenCalled();
    expect(screen.getByTestId('robot-at-2-0')).toBeTruthy();
  });
});
