import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { colorRulesGenerator } from '@/features/games/colorRules/colorRulesGame';
import { sortingNetworkGenerator } from '@/features/games/sortingNetwork/sortingNetworkGame';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';

import { ChoiceExerciseView } from '../ChoiceExerciseView';
import { LOGIC_STEP_MS } from '../logic/usePlayback';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const tick = () =>
  act(() => {
    vi.advanceTimersByTime(LOGIC_STEP_MS);
  });

describe('choice demonstrations', () => {
  it.each([colorRulesGenerator, sortingNetworkGenerator])(
    'waits for the entire explanation before reporting success',
    (generator) => {
      const exercise = generator.generate(1, createSeededRandom(1));
      const answer = vi.fn();
      const frames = defined(exercise.demonstration);
      render(<ChoiceExerciseView exercise={exercise} status="answering" onAnswer={answer} />);
      const correct = defined(exercise.options.find((option) => option.id === exercise.correctOptionId));
      fireEvent.click(screen.getByRole('button', { name: correct.accessibilityLabel }));
      expect(answer).not.toHaveBeenCalled();
      expect(screen.getByText(defined(frames[0]).caption)).toBeTruthy();
      expect(screen.getByRole('button', { name: correct.accessibilityLabel }).getAttribute('aria-disabled')).toBe(
        'true',
      );
      for (let index = 1; index < frames.length; index++) {
        tick();
        expect(answer).not.toHaveBeenCalled();
        expect(screen.getByText(defined(frames[index]).caption)).toBeTruthy();
      }
      tick();
      expect(answer).toHaveBeenCalledExactlyOnceWith({ kind: 'choice', optionId: exercise.correctOptionId });
      tick();
      expect(answer).toHaveBeenCalledTimes(1);
    },
  );

  it('does not show the solution animation after a wrong answer', () => {
    const exercise = colorRulesGenerator.generate(1, createSeededRandom(1));
    const answer = vi.fn();
    render(<ChoiceExerciseView exercise={exercise} status="answering" onAnswer={answer} />);
    const wrong = defined(exercise.options.find((option) => option.id !== exercise.correctOptionId));
    fireEvent.click(screen.getByRole('button', { name: wrong.accessibilityLabel }));
    expect(answer).toHaveBeenCalledExactlyOnceWith({ kind: 'choice', optionId: wrong.id });
    expect(screen.queryByText(defined(defined(exercise.demonstration)[0]).caption)).toBeNull();
  });

  it('automatically plays a revealed correction without sending any answer', () => {
    const exercise = colorRulesGenerator.generate(3, createSeededRandom(1));
    const answer = vi.fn();
    const frames = defined(exercise.demonstration);
    render(<ChoiceExerciseView exercise={exercise} status="revealed" onAnswer={answer} />);
    expect(screen.getByTestId('board-robot')).toBeTruthy();
    for (let index = 0; index < frames.length; index++) tick();
    expect(answer).not.toHaveBeenCalled();
  });
});
