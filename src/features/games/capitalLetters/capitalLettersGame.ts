import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { text } from '@/shared/visual/visual';

/** Letters by level: vowels, then letters of first names, then the whole alphabet. */
export const LETTERS: Record<Difficulty, readonly string[]> = {
  1: ['A', 'O', 'I', 'E', 'U'],
  2: ['A', 'O', 'I', 'E', 'U', 'L', 'M', 'T', 'S', 'R'],
  3: ['B', 'D', 'P', 'R', 'M', 'N', 'L', 'T', 'F', 'E'],
  4: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  5: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
};

/** Letters that look alike: the traps of the last levels. */
export const LOOK_ALIKES: Readonly<Record<string, readonly string[]>> = {
  E: ['F', 'L'],
  F: ['E', 'P'],
  M: ['N', 'W'],
  N: ['M', 'Z'],
  P: ['R', 'B'],
  R: ['P', 'B'],
  B: ['D', 'P'],
  D: ['B', 'O'],
  O: ['Q', 'C'],
  Q: ['O', 'G'],
  C: ['G', 'O'],
  G: ['C', 'Q'],
  I: ['L', 'T'],
  L: ['I', 'E'],
  T: ['I', 'F'],
  U: ['V', 'J'],
  V: ['U', 'W'],
  W: ['V', 'M'],
};

const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 3, 4: 4, 5: 4 };

const letterOption = (letter: string): ChoiceOption => ({
  id: letter,
  display: text(letter),
  accessibilityLabel: letter,
});

/**
 * Capital letters: find the same letter (levels 1–2: the model is shown), then the letter that is named
 * (from level 3: only heard).
 */
export const capitalLettersGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const letters = LETTERS[difficulty];
    const letter = pick(random, letters);
    const lookAlikes = difficulty >= 4 ? (LOOK_ALIKES[letter] ?? []) : [];
    const traps = [...lookAlikes, ...shuffle(random, letters)].filter((candidate) => candidate !== letter);
    const shown = difficulty <= 2;
    return {
      kind: 'choice',
      // The written instruction must not show the letter: the child would only match its shape.
      instruction: shown ? 'Trouve la même lettre.' : 'Écoute et montre la lettre que tu entends.',
      ...(shown ? {} : { speech: `Montre la lettre « ${letter} ».` }),
      subject: letter,
      prompt: shown ? [text(letter)] : [],
      options: buildOptions(random, letterOption(letter), traps.map(letterOption), OPTION_COUNT[difficulty]),
      correctOptionId: letter,
    };
  },
};
