import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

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
    expect(screen.getByRole('button', { name: 'Case 1 vide' })).toBeTruthy();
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
    expect(screen.getByRole('button', { name: 'Case 3 : S' })).toBeTruthy();
    press('Valider');
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'spelling', letters: ['B', 'U', 'S'] });
  });

  it('removes a letter when its slot is tapped', () => {
    render(<SpellingExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    press('Lettre U');
    press('Lettre B');
    press('Case 1 : U');
    expect(screen.getByRole('button', { name: 'Case 1 : B' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Case 2 vide' })).toBeTruthy();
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
    expect(screen.getByRole('button', { name: 'Case 2 vide' })).toBeTruthy();
  });

  it('writes the solution when revealed and locks tiles', () => {
    render(<SpellingExerciseView exercise={exercise} status="revealed" onAnswer={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Case 1 : B' })).toBeTruthy();
    press('Lettre S');
    expect(screen.getByRole('button', { name: 'Case 3 : S' })).toBeTruthy();
  });

  it('keeps the child letters when correct', () => {
    const { rerender } = render(<SpellingExerciseView exercise={exercise} status="answering" onAnswer={vi.fn()} />);
    ['Lettre B', 'Lettre U', 'Lettre S'].forEach(press);
    rerender(<SpellingExerciseView exercise={exercise} status="correct" onAnswer={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Case 2 : U' })).toBeTruthy();
  });
});
