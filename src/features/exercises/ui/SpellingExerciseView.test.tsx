import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { drag, hostOf, layOut } from '@/test/drag';

import type { SpellingExercise } from '../domain/types';
import { SpellingExerciseView } from './SpellingExerciseView';

const exercise: SpellingExercise = {
  kind: 'spelling',
  instruction: '',
  word: 'BUS',
  picture: 'bus',
  tiles: ['S', 'U', 'B'],
};
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('SpellingExerciseView', () => {
  it('shows the picture, empty slots and tiles', () => {
    render(<SpellingExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    expect(screen.getByTestId('picture-bus')).toBeTruthy();
    expect(screen.getByLabelText('Case 1 vide')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Lettre S' })).toBeTruthy();
  });

  it('shows an ear instead of a picture in a dictation', () => {
    const { picture: _picture, ...dictation } = exercise;
    render(<SpellingExerciseView exercise={dictation} status="answering" onAnswer={vi.fn()} />);
    expect(screen.getByTestId('dictation-ear')).toBeTruthy();
    expect(screen.queryByTestId('picture-bus')).toBeNull();
  });

  it('places letters in order and submits them', () => {
    const onAnswer = vi.fn();
    render(<SpellingExerciseView exercise={exercise} status="answering" onAnswer={onAnswer} />);
    press('Valider');
    expect(onAnswer).not.toHaveBeenCalled();
    press('Lettre B');
    press('Lettre U');
    press('Lettre S');
    expect(screen.getByLabelText('Case 3 : S')).toBeTruthy();
    press('Valider');
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'spelling', letters: ['B', 'U', 'S'] });
  });

  it('removes a letter when its slot is tapped', () => {
    render(<SpellingExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    press('Lettre U');
    press('Lettre B');
    fireEvent.click(screen.getByLabelText('Case 1 : U'));
    expect(screen.getByLabelText('Case 1 vide')).toBeTruthy();
    expect(screen.getByLabelText('Case 2 : B')).toBeTruthy();
    press('Lettre S');
    expect(screen.getByLabelText('Case 1 : S')).toBeTruthy();
  });

  it('does not accept more letters than slots', () => {
    const withExtra = { ...exercise, tiles: ['S', 'U', 'B', 'X'] };
    const onAnswer = vi.fn();
    render(<SpellingExerciseView exercise={withExtra} status="answering" onAnswer={onAnswer} />);
    ['Lettre X', 'Lettre U', 'Lettre B', 'Lettre S'].forEach(press);
    press('Valider');
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'spelling', letters: ['X', 'U', 'B'] });
  });

  it('a used tile cannot be placed twice', () => {
    render(<SpellingExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    press('Lettre B');
    press('Lettre B');
    expect(screen.getByLabelText('Case 2 vide')).toBeTruthy();
  });

  it('writes the solution when revealed and locks tiles', () => {
    render(<SpellingExerciseView exercise={exercise} status="revealed" onAnswer={vi.fn()} />);
    expect(screen.getByLabelText('Case 1 : B')).toBeTruthy();
    press('Lettre S');
    expect(screen.getByLabelText('Case 3 : S')).toBeTruthy();
  });

  it('keeps the child letters when correct', () => {
    const { rerender } = render(<SpellingExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    ['Lettre B', 'Lettre U', 'Lettre S'].forEach(press);
    rerender(<SpellingExerciseView exercise={exercise} status="correct" onAnswer={vi.fn()} />);
    expect(screen.getByLabelText('Case 2 : U')).toBeTruthy();
  });

  describe('drag and drop', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('drags letters into the slots, swaps them, and drags one back to the tray', () => {
      vi.useFakeTimers();
      const onAnswer = vi.fn();
      render(<SpellingExerciseView exercise={exercise} status="answering" onAnswer={onAnswer} />);
      [0, 1, 2].forEach((index) => layOut(screen.getByTestId(`slot-zone-${index}`), index * 100, 0, 80));
      [0, 1, 2].forEach((index) => layOut(hostOf(`tile-${index}`), index * 100, 300, 60));

      // Tiles are S, U, B: drop B in the first slot, S in the second.
      drag('tile-2', -160, -270);
      drag('tile-0', 110, -270);
      expect(screen.getByLabelText('Case 1 : B')).toBeTruthy();
      expect(screen.getByLabelText('Case 2 : S')).toBeTruthy();

      // Dropped beside the slots, a free tile stays in the tray.
      drag('tile-1', 0, 500);
      expect(screen.getByLabelText('Case 3 vide')).toBeTruthy();

      layOut(hostOf('slot-1'), 110, 10, 60);
      drag('slot-1', 100, 0);
      expect(screen.getByLabelText('Case 3 : S')).toBeTruthy();
      expect(screen.getByLabelText('Case 2 vide')).toBeTruthy();

      drag('tile-1', 10, -270);
      layOut(hostOf('slot-1'), 110, 10, 60);
      layOut(hostOf('slot-2'), 210, 10, 60);
      drag('slot-2', -100, 0);
      expect(screen.getByLabelText('Case 2 : S')).toBeTruthy();
      expect(screen.getByLabelText('Case 3 : U')).toBeTruthy();

      drag('slot-2', 0, 400);
      expect(screen.getByLabelText('Case 3 vide')).toBeTruthy();
      drag('tile-1', 110, -270);
      press('Valider');
      expect(onAnswer).toHaveBeenCalledWith({ kind: 'spelling', letters: ['B', 'S', 'U'] });
    });
  });
});
