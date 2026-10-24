import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { CodeExercise } from '../../domain/types';
import { STEP_MS } from '../PathExerciseView';
import { CodeExerciseView, instructionLabel } from './CodeExerciseView';

const exercise: CodeExercise = {
  kind: 'code',
  scenery: 'workshop',
  instruction: '',
  cols: 4,
  rows: 2,
  start: { col: 0, row: 0 },
  target: { col: 3, row: 1 },
  obstacles: [],
  blocks: ['step', 'slide', 'call'],
  maxMain: 2,
  maxProcedure: 2,
  solution: {
    main: [{ op: 'call' }],
    procedure: [
      { op: 'slide', direction: 'right' },
      { op: 'step', direction: 'down' },
    ],
  },
};

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const walk = (steps: number) => {
  for (let index = 0; index <= steps; index++) {
    act(() => {
      vi.advanceTimersByTime(STEP_MS);
    });
  }
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('CodeExerciseView', () => {
  it('writes P1, calls it from the program and sends the program once the robot has walked', () => {
    const onAnswer = vi.fn();
    render(<CodeExerciseView exercise={exercise} status="answering" onAnswer={onAnswer} />);
    fireEvent.click(screen.getByRole('radio', { name: /^P1/ }));
    expect(screen.getByRole('button', { name: 'Appeler P1' }).getAttribute('aria-disabled')).toBe('true');
    press('Jusqu’au bout à droite');
    press('Bas');
    fireEvent.click(screen.getByRole('radio', { name: /^Programme/ }));
    press('Appeler P1');
    expect(screen.getByRole('radio', { name: 'Programme : P1' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'P1 : Jusqu’au bout à droite, Bas' })).toBeTruthy();
    press('Lancer le robot');
    expect(onAnswer).not.toHaveBeenCalled();
    walk(4);
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'code', program: exercise.solution });
    expect(screen.getByTestId('cell-3-1-robot')).toBeTruthy();
  });

  it('erases the last block of the selected row and limits its length', () => {
    render(
      <CodeExerciseView
        exercise={{ ...exercise, maxProcedure: 0, blocks: ['step'] }}
        status="answering"
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.queryByRole('radio', { name: /^P1/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Appeler P1' })).toBeNull();
    press('Droite');
    press('Haut');
    expect(screen.getByRole('button', { name: 'Droite' }).getAttribute('aria-disabled')).toBe('true');
    press('Effacer');
    expect(screen.getByRole('radio', { name: 'Programme : Droite' })).toBeTruthy();
  });

  it('shows a crash and replays the solution when revealed', () => {
    const { rerender } = render(<CodeExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    press('Haut');
    press('Lancer le robot');
    walk(1);
    expect(screen.getByTestId('crash')).toBeTruthy();
    rerender(<CodeExerciseView exercise={exercise} status="revealed" onAnswer={vi.fn()} />);
    walk(5);
    expect(screen.getByTestId('cell-3-1-robot')).toBeTruthy();
  });

  it('plants a flower among hedges in the garden', () => {
    render(
      <CodeExerciseView
        exercise={{ ...exercise, scenery: 'garden', obstacles: [{ col: 1, row: 1 }] }}
        status="answering"
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByTestId('robot-grid-garden')).toBeTruthy();
    expect(screen.getByTestId('flower')).toBeTruthy();
    expect(screen.getByTestId('hedge')).toBeTruthy();
    expect(screen.queryByTestId('rock')).toBeNull();
  });

  it('names every block', () => {
    expect(instructionLabel({ op: 'call' })).toBe('P1');
    expect(instructionLabel({ op: 'slide', direction: 'up' })).toBe('Jusqu’au bout en haut');
  });
});
