import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { textOption } from '@/features/exercises/domain/choice';
import type { ChoiceOption } from '@/features/exercises/domain/types';
import type { SessionStatus } from '@/features/session/application/GameSessionService';
import { choiceExercise } from '@/test/testUtils';

import { ChoiceExerciseView, isPhraseChoice, optionSizeOf } from './ChoiceExerciseView';

describe('ChoiceExerciseView', () => {
  it('renders the prompt, caption and options', () => {
    render(
      <ChoiceExerciseView exercise={choiceExercise({ caption: 'lapin' })} status="answering" onAnswer={vi.fn()} />,
    );
    expect(screen.getByTestId('picture-cat')).toBeTruthy();
    expect(screen.getByText('lapin')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'réponse A' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'réponse B' })).toBeTruthy();
  });

  it('hides a flashed prompt after a while and shows it again on demand', () => {
    vi.useFakeTimers();
    render(<ChoiceExerciseView exercise={choiceExercise({ flashMs: 1000 })} status="answering" onAnswer={vi.fn()} />);
    expect(screen.getByTestId('choice-prompt')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByTestId('choice-prompt')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Regarder encore' }));
    expect(screen.getByTestId('choice-prompt')).toBeTruthy();
    vi.useRealTimers();
  });

  it('hides an empty prompt', () => {
    render(<ChoiceExerciseView exercise={choiceExercise({ prompt: [] })} status="answering" onAnswer={vi.fn()} />);
    expect(screen.queryByTestId('choice-prompt')).toBeNull();
  });

  it('sends the chosen option', () => {
    const onAnswer = vi.fn();
    render(<ChoiceExerciseView exercise={choiceExercise()} status="answering" onAnswer={onAnswer} />);
    fireEvent.click(screen.getByRole('button', { name: 'réponse B' }));
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'choice', optionId: 'b' });
  });

  it('highlights the wrong choice during a retry and still accepts answers', () => {
    const onAnswer = vi.fn();
    const { rerender } = render(
      <ChoiceExerciseView exercise={choiceExercise()} status="answering" onAnswer={onAnswer} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'réponse B' }));
    rerender(<ChoiceExerciseView exercise={choiceExercise()} status="retry" onAnswer={onAnswer} />);
    expect(screen.getByTestId('option-b-wrong')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'réponse A' }));
    expect(onAnswer).toHaveBeenCalledTimes(2);
  });

  it.each<SessionStatus>(['correct', 'revealed'])('shows the solution and locks options when %s', (status) => {
    const onAnswer = vi.fn();
    render(<ChoiceExerciseView exercise={choiceExercise()} status={status} onAnswer={onAnswer} />);
    expect(screen.getByTestId('option-a-right')).toBeTruthy();
    expect(screen.getByTestId('option-b-idle')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'réponse B' }));
    expect(onAnswer).not.toHaveBeenCalled();
  });
});

describe('optionSizeOf', () => {
  const option = (value: string) =>
    ({ id: value, display: { kind: 'text', text: value }, accessibilityLabel: value }) satisfies ChoiceOption;

  it('writes long answers in full, one per line', () => {
    const options = [textOption('qui ne peut pas être cassé'), textOption('qui casse tout')];
    expect(isPhraseChoice(options)).toBe(true);
    expect(isPhraseChoice([textOption('chevaux')])).toBe(false);
    render(
      <ChoiceExerciseView
        exercise={choiceExercise({ options, correctOptionId: 'qui casse tout' })}
        status="answering"
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByText('qui ne peut pas être cassé')).toBeTruthy();
  });

  it('keeps big buttons for numbers and short words', () => {
    expect(optionSizeOf([option('12'), option('à')])).toBe(96);
  });

  it('shrinks the buttons when an answer is a long word', () => {
    expect(optionSizeOf([option('nom'), option('déterminant')])).toBe(56);
  });
});
