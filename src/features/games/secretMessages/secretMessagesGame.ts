import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, sample, type RandomSource } from '@/shared/lib/random';
import { text } from '@/shared/visual/visual';

const SHORT_WORDS = [
  'CHAT',
  'LOUP',
  'LUNE',
  'PAIN',
  'VELO',
  'BOIS',
  'NUIT',
  'FEU',
  'LAIT',
  'ROI',
  'MER',
  'NID',
  'SOL',
  'BUS',
];
const LONG_WORDS = [
  'ROBOT',
  'LAPIN',
  'POMME',
  'TIGRE',
  'ARBRE',
  'CHIEN',
  'SINGE',
  'TORTUE',
  'BATEAU',
  'JARDIN',
  'CASTOR',
  'PIRATE',
];

/** Caesar's cipher: every letter moves `key` places forward in the alphabet, Z wrapping round to A. */
export function shift(message: string, key: number): string {
  return message.replace(/[A-Z]/g, (letter) =>
    String.fromCharCode(((letter.charCodeAt(0) - 65 + key + 26 * 2) % 26) + 65),
  );
}

const legend = (key: number): string =>
  `Clé ${key} : A → ${shift('A', key)}, B → ${shift('B', key)}, C → ${shift('C', key)}…`;

interface Puzzle {
  readonly instruction: string;
  readonly message: string;
  readonly caption?: string;
  readonly correct: ChoiceOption;
  readonly distractors: readonly ChoiceOption[];
}

function decode(random: RandomSource, words: readonly string[], key: number): Puzzle {
  const [secret = 'CHAT', ...others] = sample(random, words, 3);
  return {
    instruction: 'Chaque lettre a avancé dans l’alphabet. Quel est le mot caché ?',
    message: shift(secret, key),
    caption: legend(key),
    correct: textOption(secret),
    distractors: [...others, shift(secret, key * 2), shift(secret, key - 1)].map(textOption),
  };
}

function encode(random: RandomSource, key: number): Puzzle {
  const secret = pick(random, SHORT_WORDS);
  return {
    instruction: `Code le mot ${secret} : chaque lettre avance de ${key} dans l’alphabet.`,
    message: secret,
    correct: textOption(shift(secret, key)),
    distractors: [shift(secret, -key), shift(secret, key + 1), shift(secret, key - 1)]
      .filter((value) => value !== secret)
      .map(textOption),
  };
}

function findKey(random: RandomSource): Puzzle {
  const secret = pick(random, LONG_WORDS);
  const key = randomInt(random, 2, 6);
  return {
    instruction: `${secret} devient ${shift(secret, key)}. De combien chaque lettre a-t-elle avancé ?`,
    message: `${secret} → ${shift(secret, key)}`,
    correct: numberOption(key),
    distractors: [key - 1, key + 1, key + 2, 26 - key].map(numberOption),
  };
}

const LEVELS: Record<Difficulty, (random: RandomSource) => Puzzle> = {
  1: (random) => decode(random, SHORT_WORDS, 1),
  2: (random) => decode(random, SHORT_WORDS, randomInt(random, 2, 3)),
  3: (random) => encode(random, randomInt(random, 1, 3)),
  4: (random) => decode(random, LONG_WORDS, randomInt(random, 3, 5)),
  5: findKey,
};

/** Secret messages: an algorithm with a key, that the same key undoes. */
export const secretMessagesGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const puzzle = LEVELS[difficulty](random);
    return {
      kind: 'choice',
      instruction: puzzle.instruction,
      prompt: [text(puzzle.message)],
      ...(puzzle.caption === undefined ? {} : { caption: puzzle.caption }),
      options: buildOptions(random, puzzle.correct, puzzle.distractors, 3),
      correctOptionId: puzzle.correct.id,
      subject: puzzle.message,
    };
  },
};
