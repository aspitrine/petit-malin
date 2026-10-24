import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { picture } from '@/shared/visual/visual';

import type { MemoryExercise } from '../domain/types';
import { MEMORY_PEEK_MS, MemoryExerciseView } from './MemoryExerciseView';

const card = (pair: string) => ({ pair, display: picture('cat'), label: pair });
const exercise: MemoryExercise = {
  kind: 'memory',
  instruction: '',
  cards: [card('chat'), card('chien'), card('chat'), card('chien')],
  columns: 2,
};
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

afterEach(() => {
  vi.useRealTimers();
});

describe('MemoryExerciseView', () => {
  it('turns two different cards back after a look, keeps pairs and reports them all', () => {
    vi.useFakeTimers();
    const onAnswer = vi.fn();
    render(<MemoryExerciseView exercise={exercise} status="answering" onAnswer={onAnswer} />);
    press('Carte 1');
    press('Carte 2');
    expect(screen.getByTestId('card-1-up')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(MEMORY_PEEK_MS);
    });
    expect(screen.getByTestId('card-1-down')).toBeTruthy();
    press('Carte 1');
    press('Carte 3');
    press('Carte 2');
    press('Carte 4');
    expect(onAnswer).toHaveBeenCalledWith({
      kind: 'memory',
      pairs: [
        [0, 2],
        [1, 3],
      ],
    });
  });

  it('shows every card once revealed', () => {
    render(<MemoryExerciseView exercise={exercise} status="revealed" onAnswer={vi.fn()} />);
    expect(screen.getAllByRole('button', { name: 'chat' })).toHaveLength(2);
  });
});
