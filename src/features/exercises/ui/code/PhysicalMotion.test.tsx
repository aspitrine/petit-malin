import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { craneGenerator } from '@/features/games/crane/craneGame';
import { eventsGenerator } from '@/features/games/events/eventsGame';
import { turtleLoopsGenerator } from '@/features/games/turtleLoops/turtleLoopsGame';
import { createSeededRandom } from '@/shared/lib/random';

import { ExerciseView } from '../ExerciseView';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const tick = () =>
  act(() => {
    vi.advanceTimersByTime(650);
  });

describe('physical correction playback', () => {
  it('lifts and carries the same crate before placing it in the destination stack', () => {
    render(
      <ExerciseView
        exercise={craneGenerator.generate(1, createSeededRandom(1))}
        status="revealed"
        animateCorrection
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByTestId('moving-crate-1')).toBeTruthy();
    tick();
    tick();
    expect(screen.getByTestId('moving-crate-1').getAttribute('aria-label')).toContain('transportée');
    tick();
    expect(screen.getByTestId('moving-crate-1').getAttribute('aria-label')).toContain('colonne 2');
    tick();
    tick();
    expect(screen.getByTestId('moving-crate-1').getAttribute('aria-label')).toContain('posée');
  });

  it('shows the animals performing the event chain', () => {
    render(
      <ExerciseView
        exercise={eventsGenerator.generate(5, createSeededRandom(1))}
        status="revealed"
        animateCorrection
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByTestId('event-stage')).toBeTruthy();
    tick();
    tick();
    expect(screen.getAllByTestId('event-actor-active')).toHaveLength(1);
  });

  it('moves the turtle on a fixed canvas and keeps the final trace visible', () => {
    render(
      <ExerciseView
        exercise={turtleLoopsGenerator.generate(1, createSeededRandom(1))}
        status="revealed"
        animateCorrection
        onAnswer={vi.fn()}
      />,
    );
    const canvas = screen.getByTestId('turtle-playback');
    const bounds = canvas.getAttribute('viewBox');
    expect(screen.getByTestId('turtle-cursor')).toBeTruthy();
    tick();
    tick();
    expect(screen.getByTestId('turtle-playback').getAttribute('viewBox')).toBe(bounds);
    expect(screen.getByTestId('turtle-trace').getAttribute('points')).not.toBe('');
  });
});
