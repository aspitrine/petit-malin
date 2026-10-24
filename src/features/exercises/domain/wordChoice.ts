import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { BLANK } from '@/shared/lib/text';

import { buildOptions, textOption } from './choice';
import { byLevel, type ChoiceExercise, type Difficulty } from './types';

/** A caption (often a sentence with a `___`) and the words that may answer it. */
export interface WordChoice {
  readonly caption: string;
  readonly answer: string;
  /** Every word offered, the answer among them. */
  readonly choices: readonly string[];
}

/** A question of a word bank, given to a single level. */
export interface WordChoiceItem extends WordChoice {
  readonly level: Difficulty;
  /** Read aloud after the instruction; by default the caption, with a pause for its blank (empty: nothing). */
  readonly spoken?: string;
  /** Shown above the caption (a picture, a drawing). */
  readonly prompt?: ChoiceExercise['prompt'];
}

/** "« ce » ou « se »", "« la », « là » ou « l'a »". */
export function quoted(words: readonly string[]): string {
  const all = words.map((word) => `« ${word} »`);
  return all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} ou ${all.slice(-1).join('')}`;
}

/** The sentence as a narrator reads it: completed with `answer`, or with a pause where the blank is. */
export function spokenSentence(sentence: string, answer = '…'): string {
  return sentence.replace(BLANK, answer);
}

/** The caption above, each word an option. */
export function wordChoiceExercise(
  random: RandomSource,
  item: WordChoice,
  instruction: string,
  speech: string,
  prompt: ChoiceExercise['prompt'] = [],
): ChoiceExercise {
  const distractors = shuffle(
    random,
    item.choices.filter((choice) => choice !== item.answer),
  ).map(textOption);
  return {
    kind: 'choice',
    instruction,
    speech,
    prompt,
    caption: item.caption,
    options: buildOptions(random, textOption(item.answer), distractors, distractors.length + 1),
    correctOptionId: item.answer,
    subject: item.caption,
  };
}

export function wordChoicePools<T extends WordChoiceItem>(items: readonly T[]): Record<Difficulty, T[]> {
  return byLevel((level) => items.filter((item) => item.level === level));
}

/** A game drawn from a word bank: one question of the level, its instruction, then the caption read aloud. */
export function createWordChoiceGenerator<T extends WordChoiceItem>(
  items: readonly T[],
  instructionOf: (item: T) => string,
) {
  const pools = wordChoicePools(items);
  return {
    generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
      const item = pick(random, pools[difficulty]);
      const instruction = instructionOf(item);
      return wordChoiceExercise(
        random,
        item,
        instruction,
        `${instruction} ${item.spoken ?? spokenSentence(item.caption)}`.trim(),
        item.prompt,
      );
    },
  };
}
