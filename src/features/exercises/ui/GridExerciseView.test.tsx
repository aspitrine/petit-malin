import { act, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { layOut } from '@/test/drag';

import type { GridExercise } from '../domain/types';
import { cellAt, GridExerciseView } from './GridExerciseView';

const exercise: GridExercise = {
  kind: 'grid',
  instruction: '',
  cols: 4,
  rows: 2,
  given: [{ col: 1, row: 0 }],
  solution: [{ col: 2, row: 0 }],
  mirror: { axis: 'vertical', at: 2 },
};
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const cell = (name: string) => screen.getByRole('button', { name });
const coloured = () => screen.queryAllByRole('button', { name: /coloriée$/ }).map((element) => element.ariaLabel);

/** Presses the board at the first point and slides through the others; measurements resolve on the next tick. */
function slide(...points: readonly (readonly [number, number])[]) {
  const at = ([x, y]: readonly [number, number]) => ({ clientX: x, clientY: y, pageX: x, pageY: y });
  const [first = [0, 0], ...rest] = points;
  fireEvent.mouseDown(screen.getByTestId('grid-board'), { ...at(first), buttons: 1 });
  act(() => {
    vi.advanceTimersByTime(1);
  });
  rest.forEach((point, index) => {
    // The pan responder skips a move stamped like the previous one: give each its own time.
    const move = createEvent.mouseMove(document, { ...at(point), buttons: 1 });
    Object.defineProperty(move, 'timeStamp', { value: performance.now() + index + 1 });
    fireEvent(document, move);
  });
  fireEvent.mouseUp(document, at(rest.at(-1) ?? first));
}

/** The 4 × 2 board laid out on 400 × 400 pixels: cells are 100 wide and 200 tall. */
function renderBoard() {
  render(<GridExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
  layOut(screen.getByTestId('grid-board'), 0, 0, 400);
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('cellAt', () => {
  const rect = { x: 10, y: 20, width: 200, height: 100 };
  it('finds the cell under a point, or none outside the board', () => {
    expect(cellAt(rect, 4, 2, { x: 10, y: 20 })).toEqual({ col: 0, row: 0 });
    expect(cellAt(rect, 4, 2, { x: 199, y: 119 })).toEqual({ col: 3, row: 1 });
    expect(cellAt(rect, 4, 2, { x: 9, y: 50 })).toBeNull();
    expect(cellAt(rect, 4, 2, { x: 50, y: 120 })).toBeNull();
  });
});

describe('GridExerciseView', () => {
  it('shows the model cells, locked, and the mirror line', () => {
    render(<GridExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    expect(screen.getAllByRole('button', { name: /^Case/ })).toHaveLength(8);
    expect(cell('Case 2, 1 : modèle')).toHaveProperty('disabled', true);
    expect(screen.getByTestId('mirror-line')).toBeTruthy();
  });

  it('draws a horizontal mirror, or none', () => {
    const { unmount } = render(
      <GridExerciseView
        exercise={{ ...exercise, mirror: { axis: 'horizontal', at: 1 } }}
        status="answering"
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByTestId('mirror-line')).toBeTruthy();
    unmount();
    const { mirror: _mirror, ...plain } = exercise;
    render(<GridExerciseView exercise={plain} status="answering" onAnswer={vi.fn()} />);
    expect(screen.queryByTestId('mirror-line')).toBeNull();
  });

  it('colours and uncolours cells, then submits the coloured ones', () => {
    const onAnswer = vi.fn();
    render(<GridExerciseView exercise={exercise} status="answering" onAnswer={onAnswer} />);
    press('Valider');
    expect(onAnswer).not.toHaveBeenCalled();
    press('Case 3, 1');
    press('Case 4, 2');
    press('Case 4, 2 : coloriée');
    expect(cell('Case 4, 2')).toBeTruthy();
    press('Valider');
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'grid', cells: [{ col: 2, row: 0 }] });
  });

  it('shows the solution once revealed', () => {
    render(<GridExerciseView exercise={exercise} status="revealed" onAnswer={vi.fn()} />);
    expect(cell('Case 3, 1 : solution')).toHaveProperty('disabled', true);
    expect(cell('Case 4, 1')).toBeTruthy();
  });

  it('turns the coloured cells green when the answer is right', () => {
    const { rerender } = render(<GridExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    press('Case 3, 1');
    rerender(<GridExerciseView exercise={exercise} status="correct" onAnswer={vi.fn()} />);
    expect(cell('Case 3, 1 : solution')).toBeTruthy();
  });

  it('colours every cell the finger slides over, skipping the model and the outside', () => {
    renderBoard();
    slide([50, 50], [150, 50], [250, 50], [350, 300], [500, 300]);
    expect(coloured()).toEqual(['Case 1, 1 : coloriée', 'Case 3, 1 : coloriée', 'Case 4, 2 : coloriée']);
  });

  it('erases when the slide starts on a coloured cell', () => {
    renderBoard();
    slide([250, 50], [350, 50], [350, 300]);
    slide([350, 50], [250, 50], [250, 300]);
    expect(coloured()).toEqual(['Case 4, 2 : coloriée']);
  });

  it('ignores the click that follows a gesture, then accepts presses again', () => {
    renderBoard();
    slide([250, 50]);
    press('Case 3, 1 : coloriée');
    expect(coloured()).toEqual(['Case 3, 1 : coloriée']);
    vi.advanceTimersByTime(1000);
    press('Case 3, 1 : coloriée');
    expect(coloured()).toEqual([]);
  });

  it('does not paint once the answer is given', () => {
    render(<GridExerciseView exercise={exercise} status="correct" onAnswer={vi.fn()} />);
    layOut(screen.getByTestId('grid-board'), 0, 0, 400);
    slide([250, 50], [350, 50]);
    expect(screen.queryAllByRole('button', { name: /solution$/ })).toEqual([]);
  });
});
