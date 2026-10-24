import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { danceExercise } from '@/test/logicExercises';
import { disabled, press, tick } from '@/test/logicUi';

import { DanceExerciseView } from './DanceExerciseView';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('DanceExerciseView', () => {
  it('shows the model, gesture by gesture, without spending an attempt', () => {
    const answer = vi.fn();
    render(<DanceExerciseView exercise={danceExercise} status="answering" onAnswer={answer} />);
    expect(disabled('Lancer ma danse')).toBe(true);
    expect(disabled('Voir le modèle')).toBe(true);
    expect(screen.getByText('Le modèle')).toBeTruthy();
    expect(screen.getByTestId('robot-hop')).toBeTruthy();
    expect(disabled('Ajouter : Saute')).toBe(true);
    tick();
    expect(screen.getByTestId('robot-idle')).toBeTruthy();
    tick();
    expect(screen.getByText('Tape des mains')).toBeTruthy();
    expect(screen.getByTestId('robot-clap')).toBeTruthy();
    tick(6);
    expect(answer).not.toHaveBeenCalled();
    expect(screen.queryByText('Le modèle')).toBeNull();
    expect(disabled('Ajouter : Saute')).toBe(false);
    press('Voir le modèle');
    expect(screen.getByText('Le modèle')).toBeTruthy();
  });
  it('builds the motif, erases a mistake and answers once the dance is over', () => {
    const answer = vi.fn();
    render(<DanceExerciseView exercise={danceExercise} status="answering" onAnswer={answer} />);
    tick(8);
    press('Ajouter : Tourne');
    press('Effacer');
    press('Ajouter : Saute');
    press('Ajouter : Tape des mains');
    expect(disabled('Ajouter : Pas à gauche')).toBe(true);
    press('Répéter 2 fois');
    press('Lancer ma danse');
    expect(screen.getByText('Ta danse')).toBeTruthy();
    tick(7);
    expect(answer).not.toHaveBeenCalled();
    tick();
    expect(answer).toHaveBeenCalledExactlyOnceWith({ kind: 'dance', motif: ['hop', 'clap'], repetitions: 2 });
  });
  it('walks left and right, and editing stops the dance', () => {
    const answer = vi.fn();
    render(<DanceExerciseView exercise={{ ...danceExercise, repetitions: 1 }} status="retry" onAnswer={answer} />);
    expect(screen.queryByRole('button', { name: 'Répéter 2 fois' })).toBeNull();
    tick(4);
    press('Ajouter : Pas à gauche');
    press('Ajouter : Pas à droite');
    press('Lancer ma danse');
    expect(screen.getByTestId('robot-left')).toBeTruthy();
    tick(2);
    expect(screen.getByTestId('robot-right')).toBeTruthy();
    tick(2);
    expect(answer).toHaveBeenCalledExactlyOnceWith({ kind: 'dance', motif: ['left', 'right'], repetitions: 1 });
    press('Effacer');
    press('Ajouter : Tourne');
    press('Lancer ma danse');
    tick(2);
    expect(screen.getByTestId('robot-turn')).toBeTruthy();
    tick(2);
    expect(answer).toHaveBeenCalledTimes(2);
  });
  it('reveals the motif and its repeats, and replays the model without answering', () => {
    const answer = vi.fn();
    render(<DanceExerciseView exercise={danceExercise} status="revealed" onAnswer={answer} />);
    expect(screen.getByRole('button', { name: 'Répéter 2 fois' }).getAttribute('aria-pressed')).toBe('true');
    expect(disabled('Répéter 3 fois')).toBe(true);
    tick(8);
    press('Voir le modèle');
    tick(8);
    expect(answer).not.toHaveBeenCalled();
  });
});
