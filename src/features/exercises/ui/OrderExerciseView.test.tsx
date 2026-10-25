import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { text } from '@/shared/visual/visual';

import type { OrderExercise } from '../domain/types';
import { OrderExerciseView } from './OrderExerciseView';

const exercise: OrderExercise = {
  kind: 'order',
  instruction: '',
  prompt: [],
  solution: ['12', '25', '40'],
  tiles: ['40', '12', '25'],
  separator: '<',
};
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('OrderExerciseView', () => {
  it('shows empty slots separated by the separator, and the tiles', () => {
    render(<OrderExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    expect(screen.getByLabelText('Case 1 vide')).toBeTruthy();
    expect(screen.getAllByText('<')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Étiquette 40' })).toBeTruthy();
    expect(screen.queryByTestId('order-prompt')).toBeNull();
  });

  it('shows the prompt when there is one', () => {
    render(<OrderExerciseView exercise={{ ...exercise, prompt: [text('?')] }} status="answering" onAnswer={vi.fn()} />);
    expect(screen.getByTestId('order-prompt')).toBeTruthy();
  });

  it('places pieces in order and submits them', () => {
    const onAnswer = vi.fn();
    render(<OrderExerciseView exercise={exercise} status="answering" onAnswer={onAnswer} />);
    press('Valider');
    expect(onAnswer).not.toHaveBeenCalled();
    ['Étiquette 12', 'Étiquette 25', 'Étiquette 40'].forEach(press);
    expect(screen.getByLabelText('Case 3 : 40')).toBeTruthy();
    press('Valider');
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'order', pieces: ['12', '25', '40'] });
  });

  it('removes a piece when its slot is tapped, and ignores extra pieces', () => {
    const onAnswer = vi.fn();
    render(
      <OrderExerciseView
        exercise={{ ...exercise, tiles: [...exercise.tiles, '99'] }}
        status="retry"
        onAnswer={onAnswer}
      />,
    );
    press('Étiquette 25');
    press('Étiquette 12');
    fireEvent.click(screen.getByLabelText('Case 1 : 25'));
    expect(screen.getByLabelText('Case 1 vide')).toBeTruthy();
    expect(screen.getByLabelText('Case 2 : 12')).toBeTruthy();
    ['Étiquette 25', 'Étiquette 99', 'Étiquette 40'].forEach(press);
    press('Valider');
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'order', pieces: ['25', '12', '99'] });
  });

  it('shows the solution once revealed', () => {
    render(<OrderExerciseView exercise={exercise} status="revealed" onAnswer={vi.fn()} />);
    expect(screen.getByLabelText('Case 2 : 25')).toBeTruthy();
  });

  it('highlights the slots when correct', () => {
    render(<OrderExerciseView exercise={exercise} status="correct" onAnswer={vi.fn()} />);
    expect(screen.getByLabelText('Case 1 vide')).toBeTruthy();
  });
});
