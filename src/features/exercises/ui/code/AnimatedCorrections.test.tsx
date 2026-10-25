import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { bridgeExercise, debugExercise, factoryExercise, trainExercise, treasureExercise } from '@/test/logicExercises';

import { ExerciseView } from '../ExerciseView';
import { FACTORY_STEP_MS } from '../logic/FactoryExerciseView';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const tick = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe('animated corrections', () => {
  it('fills the real order slots one at a time', () => {
    render(
      <ExerciseView
        exercise={{
          kind: 'order',
          instruction: '',
          prompt: [],
          tiles: ['dort.', 'chat', 'Le'],
          solution: ['Le', 'chat', 'dort.'],
        }}
        status="revealed"
        animateCorrection
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('Case 1 vide')).toBeTruthy();
    tick(450);
    expect(screen.getByLabelText('Case 1 : Le')).toBeTruthy();
    expect(screen.getByLabelText('Case 2 vide')).toBeTruthy();
    tick(450);
    tick(450);
    expect(screen.getByLabelText('Case 3 : dort.')).toBeTruthy();
  });

  it('colours a figure progressively while preserving its model and mirror', () => {
    render(
      <ExerciseView
        exercise={{
          kind: 'grid',
          instruction: '',
          cols: 4,
          rows: 1,
          given: [
            { col: 0, row: 0 },
            { col: 1, row: 0 },
          ],
          solution: [
            { col: 2, row: 0 },
            { col: 3, row: 0 },
          ],
          mirror: { axis: 'vertical', at: 2 },
        }}
        status="revealed"
        animateCorrection
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByTestId('mirror-line')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Case 3, 1' })).toBeTruthy();
    tick(450);
    expect(screen.getByRole('button', { name: 'Case 3, 1 : solution' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Case 4, 1' })).toBeTruthy();
    tick(450);
    expect(screen.getByRole('button', { name: 'Case 4, 1 : solution' })).toBeTruthy();
  });

  it('sorts the actual wagons by insertion instead of jumping straight to the answer', () => {
    const answer = vi.fn();
    render(<ExerciseView exercise={trainExercise} status="revealed" animateCorrection onAnswer={answer} />);
    expect(screen.getByTestId('train-3-1-2')).toBeTruthy();
    tick(700);
    expect(screen.getByTestId('train-1-3-2')).toBeTruthy();
    tick(700);
    expect(screen.getByTestId('train-1-2-3')).toBeTruthy();
    expect(answer).not.toHaveBeenCalled();
  });

  it('uses the parking solver and reaches the open exit', () => {
    const answer = vi.fn();
    render(
      <ExerciseView
        exercise={{
          kind: 'parking',
          instruction: '',
          size: 4,
          minMoves: 2,
          vehicles: [
            { id: 'hero', col: 0, row: 1, length: 2, axis: 'horizontal' },
            { id: 'blocker', col: 2, row: 0, length: 2, axis: 'vertical' },
          ],
        }}
        status="revealed"
        animateCorrection
        onAnswer={answer}
      />,
    );
    expect(screen.getByTestId('barrier')).toBeTruthy();
    tick(700);
    tick(700);
    expect(screen.getByTestId('barrier-open')).toBeTruthy();
    expect(answer).not.toHaveBeenCalled();
  });

  it('replays the actual treasure search rather than immediately opening its house', () => {
    render(<ExerciseView exercise={treasureExercise} status="revealed" animateCorrection onAnswer={vi.fn()} />);
    expect(screen.queryByTestId('chest-open')).toBeNull();
    tick(800);
    expect(screen.getByText('Le numéro est plus grand que 3.')).toBeTruthy();
    tick(800);
    expect(screen.getByTestId('chest-open')).toBeTruthy();
  });

  it('automatically replays bridge moves, robot repair and parcel delivery without submitting answers', () => {
    const answer = vi.fn();
    const view = render(
      <ExerciseView exercise={bridgeExercise} status="revealed" animateCorrection onAnswer={answer} />,
    );
    expect(screen.getByRole('button', { name: 'Voir la solution' }).getAttribute('aria-disabled')).toBe('true');
    for (let step = 0; step < 6; step++) tick(600);
    view.rerender(
      <ExerciseView key="debug" exercise={debugExercise} status="revealed" animateCorrection onAnswer={answer} />,
    );
    expect(screen.getByTestId('robot-at-0-0')).toBeTruthy();
    tick(650);
    tick(650);
    tick(650);
    expect(screen.getByTestId('robot-at-2-0')).toBeTruthy();
    view.rerender(
      <ExerciseView key="factory" exercise={factoryExercise} status="revealed" animateCorrection onAnswer={answer} />,
    );
    expect(screen.getByRole('button', { name: 'Voir la solution' }).getAttribute('aria-disabled')).toBe('true');
    for (let step = 0; step < 9; step++) tick(FACTORY_STEP_MS);
    expect(screen.getByTestId('factory-deliveries-yes').childElementCount).toBe(1);
    expect(screen.getByTestId('factory-deliveries-no').childElementCount).toBe(1);
    expect(answer).not.toHaveBeenCalled();
  });
});
