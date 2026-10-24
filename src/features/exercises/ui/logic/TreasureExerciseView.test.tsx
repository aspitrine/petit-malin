import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { treasureExercise } from '@/test/logicExercises';
import { disabled, press, tick } from '@/test/logicUi';

import { TreasureExerciseView } from './TreasureExerciseView';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('TreasureExerciseView', () => {
  it('eliminates houses on either side using the hints and opens the treasure', () => {
    const answer = vi.fn();
    render(<TreasureExerciseView exercise={treasureExercise} status="answering" onAnswer={answer} />);
    expect(screen.getByText('Dans quelle maison chercher ?')).toBeTruthy();
    expect(screen.getByLabelText('3 essais restants')).toBeTruthy();
    press('Maison 2');
    expect(screen.getByText('Le numéro est plus grand que 2.')).toBeTruthy();
    expect(screen.getByTestId('pointer-2')).toBeTruthy();
    expect(disabled('Maison 1, éliminée')).toBe(true);
    press('Maison 5');
    expect(screen.getByText('Le numéro est plus petit que 5.')).toBeTruthy();
    press('Maison 4');
    expect(screen.getByTestId('chest-open')).toBeTruthy();
    expect(disabled('Maison 3, éliminée')).toBe(true);
    expect(answer).not.toHaveBeenCalled();
    tick();
    expect(answer).toHaveBeenCalledExactlyOnceWith({ kind: 'treasure', guesses: [2, 5, 4] });
  });
  it('submits an exhausted budget, requires restarting and then permits a fresh search', () => {
    const answer = vi.fn();
    const { rerender } = render(
      <TreasureExerciseView exercise={treasureExercise} status="answering" onAnswer={answer} />,
    );
    press('Maison 1');
    press('Maison 2');
    press('Maison 3');
    tick();
    expect(answer).toHaveBeenCalledWith({ kind: 'treasure', guesses: [1, 2, 3] });
    rerender(<TreasureExerciseView exercise={treasureExercise} status="retry" onAnswer={answer} />);
    expect(disabled('Maison 4')).toBe(true);
    press('Recommencer');
    press('Maison 4');
    tick();
    expect(answer).toHaveBeenLastCalledWith({ kind: 'treasure', guesses: [4] });
  });
  it('reveals the correct house and locks exploration', () => {
    const answer = vi.fn();
    render(<TreasureExerciseView exercise={treasureExercise} status="revealed" onAnswer={answer} />);
    expect(screen.getByText('Le trésor était dans la maison 4.')).toBeTruthy();
    expect(disabled('Maison 4')).toBe(true);
    expect(screen.getByTestId('chest-open')).toBeTruthy();
    expect(disabled('Recommencer')).toBe(true);
    tick(4);
    expect(answer).not.toHaveBeenCalled();
  });
});
