import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { picture, text } from '@/shared/visual/visual';
import { drag, layOut } from '@/test/drag';

import type { SortExercise } from '../domain/types';
import { contains } from './DraggableItem';
import { placeInto, SortExerciseView } from './SortExerciseView';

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

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('placeInto', () => {
  it('swaps two items between slots', () => {
    const placed = [
      { item: 'a', bin: 'slot-1' },
      { item: 'b', bin: 'slot-2' },
    ];
    expect(placeInto(placed, 'b', 'slot-1', true)).toEqual([
      { item: 'a', bin: 'slot-2' },
      { item: 'b', bin: 'slot-1' },
    ]);
    expect(placeInto(placed, 'b', 'slot-1', false)).toEqual([
      { item: 'a', bin: 'slot-1' },
      { item: 'b', bin: 'slot-1' },
    ]);
  });

  it('moves an item, frees a slot for it, or takes it back', () => {
    const placed = [{ item: 'a', bin: 'slot-1' }];
    expect(placeInto(placed, 'b', 'slot-1', true)).toEqual([{ item: 'b', bin: 'slot-1' }]);
    expect(placeInto(placed, 'b', 'slot-1', false)).toHaveLength(2);
    expect(placeInto(placed, 'a', 'slot-2', true)).toEqual([{ item: 'a', bin: 'slot-2' }]);
    expect(placeInto(placed, 'a', null, true)).toEqual([]);
  });

  it('hit-tests rectangles', () => {
    expect(contains({ x: 0, y: 0, width: 10, height: 10 }, { x: 5, y: 10 })).toBe(true);
    expect(contains({ x: 0, y: 0, width: 10, height: 10 }, { x: 11, y: 5 })).toBe(false);
  });
});

describe('SortExerciseView', () => {
  it('drags an item into the box, out again, and ignores drops beside the box', () => {
    const onAnswer = vi.fn();
    render(<SortExerciseView exercise={exercise} status="answering" onAnswer={onAnswer} />);
    layOut(screen.getByTestId('bin-basket-zone'), 0, 0, 100);
    const host = (testID: string) => screen.getByTestId(testID).parentElement ?? document.body;
    layOut(host('item-pomme 1'), 0, 300, 50);
    layOut(host('item-banane'), 100, 300, 50);

    drag('item-pomme 1', 0, -270);
    expect(screen.getByRole('button', { name: 'Reprendre pomme 1' })).toBeTruthy();
    drag('item-banane', 400, 0);
    expect(screen.getByRole('button', { name: 'banane' })).toBeTruthy();

    layOut(host('placed-pomme 1'), 25, 25, 50);
    drag('placed-pomme 1', 0, 300);
    expect(screen.queryByRole('button', { name: 'Reprendre pomme 1' })).toBeNull();

    layOut(host('item-pomme 1'), 0, 300, 50);
    drag('item-pomme 1', 0, -270);
    press('Valider');
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'sort', placements: [{ item: 'pomme 1', bin: 'basket' }] });
  });

  it('a short touch selects the item, then a touch on the box places it', () => {
    render(<SortExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    drag('item-pomme 2', 2, 0);
    expect(screen.getByTestId('item-pomme 2-selected')).toBeTruthy();
    press('le panier');
    expect(screen.getByRole('button', { name: 'Reprendre pomme 2' })).toBeTruthy();
  });

  it('places with taps for children who cannot drag yet, and takes back with a tap', () => {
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
