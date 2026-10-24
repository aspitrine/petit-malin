import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Exercise } from '../../domain/types';
import { DemonstrationView } from './DemonstrationView';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const spelling: Exercise = {
  kind: 'spelling',
  instruction: 'Écris le mot chat.',
  word: 'chat',
  picture: 'cat',
  tiles: ['t', 'h', 'c', 'a'],
};
const tick = () =>
  act(() => {
    vi.advanceTimersByTime(450);
  });

describe('DemonstrationView', () => {
  it('shows a real unanswered exercise, then places its letters one at a time and replays', () => {
    render(<DemonstrationView exercise={spelling} />);
    const example = within(screen.getByTestId('exercise-example'));
    expect(example.getByTestId('picture-cat')).toBeTruthy();
    expect(example.getByRole('button', { name: 'Case 1 vide' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Voir la correction animée' }));
    expect(example.getByRole('button', { name: 'Case 1 vide' })).toBeTruthy();
    tick();
    expect(example.getByRole('button', { name: 'Case 1 : c' })).toBeTruthy();
    expect(example.getByRole('button', { name: 'Case 2 vide' })).toBeTruthy();
    tick();
    tick();
    tick();
    expect(example.getByRole('button', { name: 'Case 4 : t' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Rejouer la correction' }));
    expect(example.getByRole('button', { name: 'Case 1 vide' })).toBeTruthy();
  });

  it('stops the correction when the help is closed', () => {
    const view = render(<DemonstrationView exercise={spelling} />);
    fireEvent.click(screen.getByRole('button', { name: 'Voir la correction animée' }));
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
