import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import { numberInWords } from '@/shared/lib/numberWords';
import { pick, randomInt, sample, shuffle, type RandomSource } from '@/shared/lib/random';
import { formatNumber } from '@/shared/lib/text';
import { text, type Visual } from '@/shared/visual/visual';

import { writtenNumber } from '../placeValue/placeValueGame';

interface Question {
  readonly instruction: string;
  readonly prompt: readonly Visual[];
  readonly caption?: string;
  readonly answer: number;
  /** Mistakes about zeros and classes first, then neighbours in the same class. */
  readonly traps: readonly number[];
}

/** A number of `length` digits where about a third of the digits are zeros (the hard part of big numbers). */
export function withZeros(random: RandomSource, length: number): number {
  const digits = Array.from({ length }, (_, index) =>
    index > 0 && randomInt(random, 0, 2) === 0 ? 0 : randomInt(random, 1, 9),
  );
  return Number(digits.join(''));
}

/** A zero forgotten, a zero too many, a digit in the class beside. */
export function zeroTraps(value: number): number[] {
  const digits = String(value);
  const zero = digits.indexOf('0', 1);
  const highest = 10 ** (digits.length - 1);
  return [
    ...(zero > 0 ? [Number(digits.slice(0, zero) + digits.slice(zero + 1))] : []),
    Number(`${digits.charAt(0)}0${digits.slice(1)}`),
    Number(`${digits.slice(0, -1)}0${digits.slice(-1)}`),
    value + highest / 10,
    value - highest / 10,
    value + 1000,
  ];
}

/** "Quarante-mille-trois-cent-cinq" → 40 305. */
function readWords(random: RandomSource, length: number): Question {
  const value = withZeros(random, length);
  return {
    instruction: 'Quel nombre est écrit en lettres ?',
    prompt: [],
    caption: numberInWords(value),
    answer: value,
    traps: zeroTraps(value),
  };
}

const PLACES = [
  'unités',
  'dizaines',
  'centaines',
  'unités de mille',
  'dizaines de mille',
  'centaines de mille',
  'unités de millions',
  'dizaines de millions',
  'centaines de millions',
];

/** "Quel est le chiffre des dizaines de mille de 482 315 ?" — all digits different. */
function digitOf(random: RandomSource, length: number): Question {
  const digits = sample(random, [1, 2, 3, 4, 5, 6, 7, 8, 9], length);
  const value = Number(digits.join(''));
  const place = randomInt(random, 3, length - 1);
  const digit = at(digits, length - 1 - place);
  return {
    instruction: `Quel est le chiffre des ${at(PLACES, place)} de ${formatNumber(value)} ?`,
    prompt: [text(formatNumber(value))],
    answer: digit,
    // The digits beside, then the others.
    traps: [at(digits, length - place), ...shuffle(random, digits)].filter((other) => other !== digit),
  };
}

/** "Combien y a-t-il de milliers en tout dans 4 567 890 ?" → 4 567, not 567 (the thousands digits). */
function howManyThousands(random: RandomSource): Question {
  const value = withZeros(random, 7);
  const answer = Math.floor(value / 1000);
  return {
    instruction: `Combien y a-t-il de milliers en tout dans ${formatNumber(value)} ?`,
    prompt: [text(formatNumber(value))],
    answer,
    traps: [answer % 1000, Math.floor(value / 1_000_000), Math.floor(value / 100), answer + 1],
  };
}

/** "Arrondis 4 567 890 au million le plus proche." */
function rounding(random: RandomSource): Question {
  const millions = randomInt(random, 1, 98);
  // Never exactly halfway: the rule for 5 is not the point here.
  const rest = pick(random, [randomInt(random, 50_000, 450_000), randomInt(random, 550_000, 950_000)]);
  const value = millions * 1_000_000 + rest;
  const answer = (millions + (rest > 500_000 ? 1 : 0)) * 1_000_000;
  return {
    instruction: `Arrondis ${formatNumber(value)} au million le plus proche.`,
    prompt: [text(formatNumber(value))],
    answer,
    traps: [
      rest > 500_000 ? answer - 1_000_000 : answer + 1_000_000,
      millions * 1_000_000 + Math.round(rest / 100_000) * 100_000,
      millions * 100_000,
      answer * 10,
    ],
  };
}

type Draw = (random: RandomSource) => Question;

/** Up to 99 999, then classes up to a million, then millions, then counting thousands, then milliards and rounding. */
export const BIG_NUMBERS_LEVELS: Record<Difficulty, { readonly draws: readonly Draw[]; readonly options: number }> = {
  1: { draws: [(random) => readWords(random, 5)], options: 3 },
  2: { draws: [(random) => digitOf(random, 6), (random) => readWords(random, 6)], options: 4 },
  3: { draws: [(random) => digitOf(random, 9), (random) => readWords(random, 7)], options: 4 },
  4: { draws: [howManyThousands, (random) => readWords(random, 8)], options: 4 },
  5: { draws: [rounding, (random) => readWords(random, 10)], options: 4 },
};

export const bigNumbersGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = BIG_NUMBERS_LEVELS[difficulty];
    const question = pick(random, level.draws)(random);
    const distractors = question.traps.filter((trap) => trap > 0 && trap !== question.answer);
    const neighbours = [1, 2, 3].flatMap((delta) => [question.answer + delta, question.answer - delta]);
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      ...(question.caption === undefined ? {} : { caption: question.caption }),
      options: buildOptions(
        random,
        writtenNumber(question.answer),
        [...distractors, ...neighbours.filter((value) => value > 0)].map(writtenNumber),
        level.options,
      ),
      correctOptionId: String(question.answer),
      subject: `${question.instruction} ${question.caption ?? ''}`,
    };
  },
};
