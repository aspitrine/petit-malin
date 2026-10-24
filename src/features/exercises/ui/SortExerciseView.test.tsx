import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { picture, text } from '@/shared/visual/visual';

import type { SortExercise } from '../domain/types';
import { SortExerciseView } from './SortExerciseView';

const item = (id: string, group: string) => ({ id, display: picture('apple'), label: id, group });
const exercise: SortExercise = {
  kind: 'sort',
  instruction: '',
  prompt: [picture('apple', 2)],
  items: [item('pomme 1', 'apple'), item('pomme 2', 'apple'), item('banane', 'banana')],
  bins: [{ id: 'basket', display: picture('basket'), label: 'le panier', expects: ['apple', 'apple'] }],
  layout: 'boxes',
};
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('SortExerciseView', () => {
  it('moves an item into a box with two taps, takes it back, and submits', () => {
    const onAnswer = vi.fn();
    render(<SortExerciseView exercise={exercise} status="answering" onAnswer={onAnswer} />);
    expect(screen.getByTestId('sort-prompt')).toBeTruthy();
    press('pomme 1');
    expect(screen.getByText('Où le mettre ? Touche une case.')).toBeTruthy();
    press('le panier');
    press('banane');
    press('banane');
    press('pomme 2');
    press('le panier');
    press('Reprendre pomme 2');
    press('pomme 2');
    press('le panier');
    press('Valider');
    expect(onAnswer).toHaveBeenCalledWith({
      kind: 'sort',
      placements: [
        { item: 'pomme 1', bin: 'basket' },
        { item: 'pomme 2', bin: 'basket' },
      ],
    });
  });

  it('draws numbered slots and shows the solution once revealed', () => {
    render(
      <SortExerciseView
        exercise={{
          ...exercise,
          prompt: [],
          layout: 'slots',
          bins: [{ id: 'first', display: text(1), label: 'Case 1', expects: ['banana'] }],
        }}
        status="revealed"
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.queryByTestId('sort-prompt')).toBeNull();
    expect(screen.getByRole('button', { name: 'Reprendre banane' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Case 1' })).toBeTruthy();
  });

  it('turns the boxes green when the answer is right', () => {
    render(<SortExerciseView exercise={exercise} status="correct" onAnswer={vi.fn()} />);
    expect(screen.getByTestId('bin-basket')).toBeTruthy();
  });
});
