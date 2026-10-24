import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { bridgeExercise } from '@/test/logicExercises';
import { disabled, press, tick } from '@/test/logicUi';

import { BridgeExerciseView } from './BridgeExerciseView';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const beaverOn = (stump: number) => screen.queryByTestId(`beaver-on-${stump}`) !== null;

function crossFirstPlank() {
  press('Souche 2');
  tick();
  press('Ramasser la planche entre 1 et 2');
}

describe('BridgeExerciseView', () => {
  it('walks, picks up the plank behind, lays it ahead and answers on arrival', () => {
    const answer = vi.fn();
    render(<BridgeExerciseView exercise={bridgeExercise} status="answering" onAnswer={answer} />);
    expect(beaverOn(1)).toBe(true);
    expect(disabled('Souche 3, arrivée')).toBe(true);
    expect(disabled('Annuler')).toBe(true);
    crossFirstPlank();
    expect(beaverOn(2)).toBe(true);
    expect(screen.getByTestId('carried-1')).toBeTruthy();
    expect(screen.getByText('Touche les pointillés pour poser la planche.')).toBeTruthy();
    press('Poser la planche entre 2 et 3');
    press('Souche 3, arrivée');
    expect(answer).not.toHaveBeenCalled();
    tick();
    expect(answer).toHaveBeenCalledExactlyOnceWith({
      kind: 'bridge',
      moves: [
        { action: 'walk', from: 0, to: 1 },
        { action: 'take', from: 1, to: 0 },
        { action: 'place', from: 1, to: 2 },
        { action: 'walk', from: 1, to: 2 },
      ],
    });
  });
  it('undoes the last action and starts again', () => {
    render(<BridgeExerciseView exercise={bridgeExercise} status="retry" onAnswer={vi.fn()} />);
    crossFirstPlank();
    press('Annuler');
    expect(screen.queryByTestId('carried-1')).toBeNull();
    expect(beaverOn(2)).toBe(true);
    press('Recommencer');
    expect(beaverOn(1)).toBe(true);
    expect(disabled('Recommencer')).toBe(true);
  });
  it('says so when the carried plank fits nowhere from here', () => {
    render(
      <BridgeExerciseView
        exercise={{
          kind: 'bridge',
          instruction: '',
          islands: [
            { col: 1, row: 0 },
            { col: 0, row: 0 },
            { col: 2, row: 0 },
            { col: 2, row: 2 },
          ],
          start: 0,
          target: 3,
          planks: [
            { from: 0, to: 1 },
            { from: 0, to: 2 },
          ],
        }}
        status="answering"
        onAnswer={vi.fn()}
      />,
    );
    press('Ramasser la planche entre 1 et 2');
    expect(disabled('Ramasser la planche entre 1 et 3')).toBe(true);
    press('Souche 3');
    tick();
    expect(screen.getByText('La planche ne tient pas ici : va sur une autre souche.')).toBeTruthy();
  });
  it('replays the solution move by move', () => {
    const answer = vi.fn();
    render(<BridgeExerciseView exercise={bridgeExercise} status="revealed" onAnswer={answer} />);
    expect(beaverOn(3)).toBe(true);
    expect(screen.queryByRole('button', { name: 'Annuler' })).toBeNull();
    press('Voir la solution');
    expect(beaverOn(1)).toBe(true);
    tick(2);
    expect(beaverOn(2)).toBe(true);
    expect(screen.getByTestId('carried-1')).toBeTruthy();
    tick(3);
    expect(beaverOn(3)).toBe(true);
    expect(answer).not.toHaveBeenCalled();
  });
});
