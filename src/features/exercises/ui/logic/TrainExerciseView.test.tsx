import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ScreenScaleContext } from '@/shared/ui/screenLayout';
import { trainExercise } from '@/test/logicExercises';
import { disabled, press, tick } from '@/test/logicUi';

import { TrainExerciseView } from './TrainExerciseView';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function drag(number: number, distance: number) {
  const at = (x: number) => ({ clientX: x, clientY: 100, pageX: x, pageY: 100 });
  fireEvent.mouseDown(screen.getByTestId(`wagon-${number}`), { ...at(100), buttons: 1 });
  fireEvent.mouseMove(document, { ...at(100 + distance), buttons: 1 });
  fireEvent.mouseUp(document, at(100 + distance));
}

const order = (wagons: string) => screen.queryByTestId(`train-${wagons}`) !== null;

describe('TrainExerciseView', () => {
  it('moves the neighbours into place while the dragged wagon is still held', () => {
    const answer = vi.fn();
    render(<TrainExerciseView exercise={trainExercise} status="answering" onAnswer={answer} />);
    fireEvent.mouseDown(screen.getByTestId('wagon-3'), { clientX: 100, clientY: 100, buttons: 1 });
    fireEvent.mouseMove(document, { clientX: 230, clientY: 100, buttons: 1 });
    expect(order('1-2-3')).toBe(true);
    expect(disabled('Valider')).toBe(true);
    expect(answer).not.toHaveBeenCalled();
    fireEvent.mouseUp(document, { clientX: 230, clientY: 100 });
    expect(disabled('Valider')).toBe(false);
  });
  it('keeps the same drag when moving back across several slots', () => {
    render(<TrainExerciseView exercise={trainExercise} status="answering" onAnswer={vi.fn()} />);
    fireEvent.mouseDown(screen.getByTestId('wagon-3'), { clientX: 100, clientY: 100, buttons: 1 });
    fireEvent.mouseMove(document, { clientX: 230, clientY: 100, buttons: 1 });
    expect(order('1-2-3')).toBe(true);
    fireEvent.mouseMove(document, { clientX: 165, clientY: 100, buttons: 1 });
    expect(order('1-3-2')).toBe(true);
    fireEvent.mouseUp(document, { clientX: 165, clientY: 100 });
    expect(order('1-3-2')).toBe(true);
  });
  it('restores the previous order if the gesture is interrupted', () => {
    const answer = vi.fn();
    render(<TrainExerciseView exercise={trainExercise} status="answering" onAnswer={answer} />);
    fireEvent.mouseDown(screen.getByTestId('wagon-3'), { clientX: 100, clientY: 100, buttons: 1 });
    fireEvent.mouseMove(document, { clientX: 230, clientY: 100, buttons: 1 });
    expect(order('1-2-3')).toBe(true);
    fireEvent.blur(window);
    expect(order('3-1-2')).toBe(true);
    expect(disabled('Valider')).toBe(false);
    expect(answer).not.toHaveBeenCalled();
  });
  it('drops a dragged wagon in the nearest place and answers when Valider is pressed', () => {
    const answer = vi.fn();
    render(<TrainExerciseView exercise={trainExercise} status="answering" onAnswer={answer} />);
    expect(order('3-1-2')).toBe(true);
    drag(3, 130);
    expect(order('1-2-3')).toBe(true);
    expect(answer).not.toHaveBeenCalled();
    press('Valider');
    expect(disabled('Wagon 3')).toBe(true);
    tick();
    expect(answer).toHaveBeenCalledExactlyOnceWith({ kind: 'train', wagons: [1, 2, 3] });
  });
  it('takes the page scale into account', () => {
    render(
      <ScreenScaleContext value={0.5}>
        <TrainExerciseView exercise={trainExercise} status="answering" onAnswer={vi.fn()} />
      </ScreenScaleContext>,
    );
    drag(3, 64);
    expect(order('1-2-3')).toBe(true);
  });
  it('a short touch counts as a tap', () => {
    render(<TrainExerciseView exercise={trainExercise} status="answering" onAnswer={vi.fn()} />);
    drag(3, 2);
    expect(screen.getByText('Où va le wagon 3 ? Touche sa nouvelle place.')).toBeTruthy();
  });
  it('places a wagon by touching it, then its new place, and starts again', () => {
    const answer = vi.fn();
    render(<TrainExerciseView exercise={trainExercise} status="retry" onAnswer={answer} />);
    expect(disabled('Recommencer')).toBe(true);
    press('Wagon 3');
    press('Wagon 2');
    expect(order('1-2-3')).toBe(true);
    press('Recommencer');
    expect(order('3-1-2')).toBe(true);
    press('Valider');
    tick();
    expect(answer).toHaveBeenCalledExactlyOnceWith({ kind: 'train', wagons: [3, 1, 2] });
  });
  it('shows the ordered train and locks the wagons', () => {
    const answer = vi.fn();
    render(<TrainExerciseView exercise={trainExercise} status="revealed" onAnswer={answer} />);
    expect(order('1-2-3')).toBe(true);
    expect(disabled('Valider')).toBe(true);
    drag(3, -200);
    press('Wagon 2');
    tick();
    expect(answer).not.toHaveBeenCalled();
  });
});
