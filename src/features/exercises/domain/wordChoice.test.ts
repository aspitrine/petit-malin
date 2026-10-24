import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';
import { text } from '@/shared/visual/visual';

import {
  createWordChoiceGenerator,
  quoted,
  spokenSentence,
  type WordChoiceItem,
  wordChoiceExercise,
  wordChoicePools,
} from './wordChoice';

const item = { caption: 'Il ___ lave.', answer: 'se', choices: ['ce', 'se'] };

describe('word choices', () => {
  it('quotes one, two or three words', () => {
    expect(quoted(['a'])).toBe('« a »');
    expect(quoted(['ce', 'se'])).toBe('« ce » ou « se »');
    expect(quoted(['la', 'là', "l'a"])).toBe("« la », « là » ou « l'a »");
  });

  it('reads the sentence completed or with a pause', () => {
    expect(spokenSentence(item.caption, item.answer)).toBe('Il se lave.');
    expect(spokenSentence(item.caption)).toBe('Il … lave.');
  });

  it('offers every choice once, the answer among them', () => {
    const exercise = wordChoiceExercise(createSeededRandom(3), item, 'Complète.', 'Complète. Il se lave.');
    expect(exercise.options.map((option) => option.id).sort()).toEqual(['ce', 'se']);
    expect(exercise.correctOptionId).toBe('se');
    expect(exercise.caption).toBe('Il ___ lave.');
    expect(exercise.subject).toBe('Il ___ lave.');
    expect(exercise.prompt).toEqual([]);
  });

  it('gives each item to its level and reads the caption, or what is to be spoken', () => {
    const items: WordChoiceItem[] = [
      { ...item, level: 1 },
      {
        caption: 'chat',
        answer: 'chats',
        choices: ['chats', 'chatx'],
        level: 2,
        spoken: 'un chat',
        prompt: [text('x')],
      },
    ];
    expect(wordChoicePools(items)[2]).toHaveLength(1);
    const generator = createWordChoiceGenerator(items, () => 'Choisis.');
    expect(generator.generate(1, createSeededRandom(1)).speech).toBe('Choisis. Il … lave.');
    expect(generator.generate(2, createSeededRandom(1)).speech).toBe('Choisis. un chat');
    expect(generator.generate(2, createSeededRandom(1)).prompt).toEqual([text('x')]);
  });
});
