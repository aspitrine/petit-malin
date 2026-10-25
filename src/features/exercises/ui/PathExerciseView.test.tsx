import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { drag, hostOf, layOut } from '@/test/drag';

import type { PathExercise } from '../domain/types';
import { facingAlong, PathExerciseView, STEP_MS } from './PathExerciseView';

const exercise: PathExercise = {
  kind: 'path',
  instruction: '',
  cols: 3,
  rows: 2,
  start: { col: 0, row: 0 },
  target: { col: 2, row: 0 },
  obstacles: [{ col: 1, row: 0 }],
  maxMoves: 4,
};

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const cell = (col: number, row: number, content: string) => screen.getByTestId(`cell-${col}-${row}-${content}`);
/** Lets the robot walk `steps` cells (plus the final pause before the verdict); one timer per step. */
const tick = () =>
  act(() => {
    vi.advanceTimersByTime(STEP_MS);
  });
const walkSteps = (steps: number) => {
  for (let index = 0; index <= steps; index++) tick();
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('PathExerciseView', () => {
  it('draws the robot, the star and obstacles', () => {
    render(<PathExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    expect(cell(0, 0, 'robot')).toBeTruthy();
    expect(cell(2, 0, 'target')).toBeTruthy();
    expect(cell(1, 0, 'rock')).toBeTruthy();
    expect(cell(1, 1, 'empty')).toBeTruthy();
    expect(screen.getByText('Glisse des flèches ici')).toBeTruthy();
  });

  it('builds a program, erases a step and launches the robot', () => {
    const onAnswer = vi.fn();
    render(<PathExerciseView exercise={exercise} status="answering" onAnswer={onAnswer} />);
    press('Bas');
    press('Droite');
    press('Haut');
    press('Effacer');
    press('Droite');
    press('Haut');
    expect(screen.getByText('4 / 4')).toBeTruthy();
    press('Lancer le robot');
    expect(onAnswer).not.toHaveBeenCalled();
    tick();
    tick();
    expect(cell(1, 1, 'robot')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Haut' }).getAttribute('aria-disabled')).toBe('true');
    walkSteps(2);
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'path', moves: ['down', 'right', 'right', 'up'] });
    expect(onAnswer).toHaveBeenCalledTimes(1);
    walkSteps(4);
    expect(onAnswer).toHaveBeenCalledTimes(1);
  });

  it('drags arrows into the program, and arrows out of it', () => {
    render(<PathExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    layOut(screen.getByTestId('robot-program'), 0, 0, 200);
    layOut(hostOf('arrow-right'), 300, 300, 60);
    drag('arrow-right', -250, -250);
    drag('arrow-right', -250, -250);
    drag('arrow-right', 300, 0);
    expect(screen.getByLabelText('Programme : 2 sur 4 flèches')).toBeTruthy();

    layOut(hostOf('program-0'), 10, 10, 30);
    drag('program-0', 0, 20);
    expect(screen.getByLabelText('Programme : 2 sur 4 flèches')).toBeTruthy();
    drag('program-0', 0, 400);
    expect(screen.getByLabelText('Programme : 1 sur 4 flèches')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Retirer la flèche 1 : Droite' }));
    expect(screen.getByLabelText('Programme : 0 sur 4 flèches')).toBeTruthy();
  });

  it('disables arrows once the program is full', () => {
    render(<PathExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    for (let i = 0; i < 6; i++) press('Gauche');
    expect(screen.getByText('4 / 4')).toBeTruthy();
  });

  it('disables launch and erase while the program is empty', () => {
    const onAnswer = vi.fn();
    render(<PathExerciseView exercise={exercise} status="answering" onAnswer={onAnswer} />);
    press('Lancer le robot');
    press('Effacer');
    expect(onAnswer).not.toHaveBeenCalled();
    expect(screen.getByText('0 / 4')).toBeTruthy();
  });

  it('shows where the robot crashed after a wrong run', () => {
    const { rerender } = render(<PathExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    press('Droite');
    press('Lancer le robot');
    walkSteps(0);
    rerender(<PathExerciseView exercise={exercise} status="retry" onAnswer={vi.fn()} />);
    expect(cell(0, 0, 'crash')).toBeTruthy();
    expect(screen.getByTestId('crash')).toBeTruthy();
  });

  it('shows the robot on the star after a successful run', () => {
    const { rerender } = render(<PathExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    ['Bas', 'Droite', 'Droite', 'Haut'].forEach(press);
    press('Lancer le robot');
    walkSteps(4);
    rerender(<PathExerciseView exercise={exercise} status="correct" onAnswer={vi.fn()} />);
    expect(cell(2, 0, 'robot')).toBeTruthy();
    expect(cell(0, 0, 'empty')).toBeTruthy();
  });

  it('reveals the shortest path and locks the controls', () => {
    const onAnswer = vi.fn();
    render(<PathExerciseView exercise={exercise} status="revealed" onAnswer={onAnswer} />);
    expect(cell(0, 0, 'robot')).toBeTruthy();
    walkSteps(4);
    expect(cell(2, 0, 'robot')).toBeTruthy();
    expect(onAnswer).not.toHaveBeenCalled();
    press('Haut');
    expect(screen.getByText('4 / 4')).toBeTruthy();
  });

  it('reveals nothing when the target is unreachable', () => {
    render(<PathExerciseView exercise={{ ...exercise, rows: 1 }} status="revealed" onAnswer={vi.fn()} />);
    expect(cell(0, 0, 'robot')).toBeTruthy();
  });
});

describe('facingAlong', () => {
  it('looks towards the last horizontal step walked so far', () => {
    const trail = [
      { col: 1, row: 0 },
      { col: 0, row: 0 },
      { col: 0, row: 1 },
      { col: 1, row: 1 },
    ];
    expect(facingAlong(trail, 0)).toBe('right');
    expect(facingAlong(trail, 2)).toBe('left');
    expect(facingAlong(trail, 3)).toBe('right');
    expect(
      facingAlong(
        [
          { col: 0, row: 0 },
          { col: 0, row: 1 },
        ],
        1,
      ),
    ).toBe('right');
  });
});
