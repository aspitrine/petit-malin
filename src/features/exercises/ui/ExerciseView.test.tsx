import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { choiceExercise } from '@/test/testUtils';

import { ExerciseView } from './ExerciseView';

describe('ExerciseView', () => {
  it('renders a choice exercise', () => {
    render(<ExerciseView exercise={choiceExercise()} status="answering" onAnswer={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'réponse A' })).toBeTruthy();
  });

  it('renders a path exercise', () => {
    render(
      <ExerciseView
        exercise={{
          kind: 'path',
          instruction: '',
          cols: 2,
          rows: 1,
          start: { col: 0, row: 0 },
          target: { col: 1, row: 0 },
          obstacles: [],
          maxMoves: 2,
        }}
        status="answering"
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByTestId('robot-grid-workshop')).toBeTruthy();
  });

  it('renders a spelling exercise', () => {
    render(
      <ExerciseView
        exercise={{ kind: 'spelling', instruction: '', word: 'BUS', picture: 'bus', tiles: ['B', 'U', 'S'] }}
        status="answering"
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Valider' })).toBeTruthy();
  });

  it('renders an order exercise', () => {
    render(
      <ExerciseView
        exercise={{ kind: 'order', instruction: '', prompt: [], solution: ['a', 'b'], tiles: ['b', 'a'] }}
        status="answering"
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Étiquette a' })).toBeTruthy();
  });

  it('renders a grid exercise', () => {
    render(
      <ExerciseView
        exercise={{ kind: 'grid', instruction: '', cols: 2, rows: 1, given: [], solution: [{ col: 0, row: 0 }] }}
        status="answering"
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Case 1, 1' })).toBeTruthy();
  });
});
