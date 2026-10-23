import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { GridExercise } from '../domain/types';
import { GridExerciseView } from './GridExerciseView';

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
});
