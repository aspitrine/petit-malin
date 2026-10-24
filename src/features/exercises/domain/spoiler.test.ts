import { describe, expect, it } from 'vitest';

import { textOption } from './choice';
import { spoilerOf, spoils } from './spoiler';
import type { ChoiceExercise } from './types';

const choice = (overrides: Partial<ChoiceExercise>): ChoiceExercise => ({
  kind: 'choice',
  instruction: '',
  prompt: [],
  options: [textOption('a'), textOption('à')],
  correctOptionId: 'a',
  ...overrides,
});

describe('spoilers', () => {
  it('reads the answer and fills the blank of the question', () => {
    expect(spoilerOf(choice({ caption: 'Il ___ un vélo.' }))).toEqual({
      answer: 'a',
      completed: 'Il a un vélo.',
      context: ['il', 'un', 'vélo'],
    });
    expect(
      spoilerOf(
        choice({ prompt: [{ kind: 'text', text: '12 + 7' }], options: [textOption('19')], correctOptionId: '19' }),
      ),
    ).toEqual({
      answer: '19',
      context: ['12', '7'],
    });
    expect(
      spoilerOf(
        choice({
          options: [{ id: 'cat', display: { kind: 'picture', picture: 'cat' }, accessibilityLabel: 'chat' }],
          correctOptionId: 'cat',
        }),
      ),
    ).toBeNull();
    expect(spoilerOf(choice({ correctOptionId: 'missing' }))).toBeNull();
    expect(spoilerOf({ kind: 'spelling', instruction: '', word: 'lapin', tiles: [] })).toEqual({
      answer: 'lapin',
      context: [],
    });
    expect(spoilerOf({ kind: 'order', instruction: '', prompt: [], solution: ['le', 'chat'], tiles: [] })?.answer).toBe(
      'le chat',
    );
    expect(
      spoilerOf({
        kind: 'path',
        instruction: '',
        cols: 1,
        rows: 1,
        start: { col: 0, row: 0 },
        target: { col: 0, row: 0 },
        obstacles: [],
        maxMoves: 1,
      }),
    ).toBeNull();
  });

  it('spots the question itself among the examples', () => {
    const spoiler = { answer: 'a', completed: 'Il a un vélo.', context: ['il', 'un', 'vélo'] };
    expect(spoils('Il a un vélo rouge.', spoiler)).toBe(true);
    expect(spoils('Il a un chat. Il va à l’école.', spoiler)).toBe(false);
  });

  it('spots a long answer, but not a short word found everywhere', () => {
    expect(spoils('Un cheval → des chevaux.', { answer: 'chevaux', context: [] })).toBe(true);
    expect(spoils('Le cheval galope.', { answer: 'chevaux', context: [] })).toBe(false);
    expect(spoils('Ils ont faim.', { answer: 'ont', context: [] })).toBe(false);
    expect(spoils('un œil → des yeux', { answer: 'yeux', context: ['un', 'œil'] })).toBe(true);
  });

  it('spots a calculation only when it is the same calculation', () => {
    const spoiler = { answer: '19', context: ['12', '7'] };
    expect(spoils('12 + 7 = 19', spoiler)).toBe(true);
    expect(spoils('10 + 9 = 19', spoiler)).toBe(false);
    expect(spoils('Il y a 19 billes.', { answer: '19', context: [] })).toBe(false);
  });
});
