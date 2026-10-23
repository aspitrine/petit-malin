import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ScreenScaleContext } from '@/shared/ui/screenLayout';

import { HERO_ID } from '../domain/parking';
import type { ParkingExercise } from '../domain/types';
import { EXIT_MS, ParkingExerciseView, snapDelta } from './ParkingExerciseView';

/*
 *   0 1 2 3 4
 * 1 . . . B .
 * 2 H H . B .   ← exit
 * 4 . . . T T T  (truck, row 4)
 */
const exercise: ParkingExercise = {
  kind: 'parking',
  instruction: '',
  size: 5,
  vehicles: [
    { id: HERO_ID, axis: 'horizontal', length: 2, col: 0, row: 2 },
    { id: 'blocker', axis: 'vertical', length: 2, col: 3, row: 1 },
    { id: 'truck', axis: 'horizontal', length: 3, col: 2, row: 4 },
  ],
  minMoves: 2,
};

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const disabled = (name: string) => screen.getByRole('button', { name }).getAttribute('aria-disabled') === 'true';

/** Mouse drag through react-native-web's responder system. */
function drag(testID: string, dx: number, dy: number) {
  const target = screen.getByTestId(testID);
  fireEvent.mouseDown(target, { clientX: 100, clientY: 100, pageX: 100, pageY: 100, buttons: 1 });
  fireEvent.mouseMove(document, { clientX: 100 + dx, clientY: 100 + dy, pageX: 100 + dx, pageY: 100 + dy, buttons: 1 });
  fireEvent.mouseUp(document, { clientX: 100 + dx, clientY: 100 + dy, pageX: 100 + dx, pageY: 100 + dy });
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('snapDelta', () => {
  it('rounds a drag to whole cells, within the free range', () => {
    expect(snapDelta(130, 60, { min: -1, max: 3 })).toBe(2);
    expect(snapDelta(20, 60, { min: -1, max: 3 })).toBe(0);
    expect(snapDelta(-500, 60, { min: -1, max: 3 })).toBe(-1);
    expect(snapDelta(-10, 60, { min: 0, max: 3 })).toBe(0);
  });
});

describe('ParkingExerciseView', () => {
  it('converts screen drags to board cells when the page is scaled down', () => {
    render(
      <ScreenScaleContext value={0.5}>
        <ParkingExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />
      </ScreenScaleContext>,
    );
    drag('vehicle-truck', -50, 0);
    expect(screen.getByText('1 coup')).toBeTruthy();
    // Fifty screen pixels at half scale pass the midpoint of a second board cell.
    drag('vehicle-truck', 0, 0);
    expect(disabled('Gauche')).toBe(true);
  });
  it('names every vehicle and shows the exit', () => {
    render(<ParkingExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'voiture rouge' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'voiture verte' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'camion jaune' })).toBeTruthy();
    expect(screen.getByTestId('parking-exit')).toBeTruthy();
    expect(within(screen.getByTestId(`vehicle-${HERO_ID}`)).getByTestId('picture-parking-car-red')).toBeTruthy();
    expect(within(screen.getByTestId('vehicle-blocker')).getByTestId('picture-parking-car-green')).toBeTruthy();
    expect(within(screen.getByTestId('vehicle-truck')).getByTestId('picture-parking-truck-yellow')).toBeTruthy();
    expect(screen.getByText('0 coup')).toBeTruthy();
  });

  it('frees the red car with drags and validates once it has driven out', () => {
    const onAnswer = vi.fn();
    render(<ParkingExerciseView exercise={exercise} status="answering" onAnswer={onAnswer} />);
    drag('vehicle-blocker', 0, -70);
    expect(screen.getByText('1 coup')).toBeTruthy();
    drag(`vehicle-${HERO_ID}`, 400, 0);
    expect(screen.getByText('2 coups')).toBeTruthy();
    expect(onAnswer).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(EXIT_MS);
    });
    expect(onAnswer).toHaveBeenCalledWith({
      kind: 'parking',
      moves: [
        { vehicleId: 'blocker', delta: -1 },
        { vehicleId: HERO_ID, delta: 3 },
      ],
    });
  });

  it('ignores drags that stay within a cell or hit a wall', () => {
    render(<ParkingExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    drag('vehicle-blocker', 0, 10);
    drag(`vehicle-${HERO_ID}`, -200, 0);
    expect(screen.getByText('0 coup')).toBeTruthy();
  });

  it('moves the selected vehicle with the arrows, then restarts', () => {
    render(<ParkingExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    expect(disabled('Gauche')).toBe(true);
    drag('vehicle-truck', 0, 0);
    expect(disabled('Gauche')).toBe(false);
    expect(disabled('Droite')).toBe(true);
    press('Gauche');
    press('Gauche');
    expect(screen.getByText('2 coups')).toBeTruthy();
    drag('vehicle-blocker', 0, 0);
    expect(screen.getByRole('button', { name: 'Haut' })).toBeTruthy();
    press('Bas');
    expect(screen.getByText('3 coups')).toBeTruthy();
    press('Recommencer');
    expect(screen.getByText('0 coup')).toBeTruthy();
    expect(disabled('Gauche')).toBe(true);
  });

  it('locks the board once the round is over', () => {
    render(<ParkingExerciseView exercise={exercise} status="correct" onAnswer={vi.fn()} />);
    drag('vehicle-blocker', 0, -70);
    expect(screen.getByText('0 coup')).toBeTruthy();
    expect(disabled('Recommencer')).toBe(true);
  });
});
