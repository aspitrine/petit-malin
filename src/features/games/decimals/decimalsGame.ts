import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty, OrderExercise } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import { pick, randomInt, sample, scramble, shuffle, type RandomSource } from '@/shared/lib/random';
import { formatDecimal } from '@/shared/lib/text';
import { text, type Visual } from '@/shared/visual/visual';

interface Question {
  readonly instruction: string;
  readonly prompt: readonly Visual[];
  readonly answer: number;
  /** Mistakes about the place of the comma, before plain neighbours. */
  readonly traps: readonly number[];
}

/** Values are built from whole thousandths, so 0,1 + 0,2 is exactly 0,3 once written. */
const thousandths = (value: number): number => value / 1000;

/** "37/10" → 3,7; "245/100" → 2,45: a decimal fraction written with a comma. */
function decimalFraction(random: RandomSource): Question {
  const denominator = pick(random, [10, 100]);
  const numerator = denominator === 10 ? randomInt(random, 11, 99) : randomInt(random, 101, 999);
  const answer = numerator / denominator;
  return {
    instruction: `Comment écrit-on ${numerator}/${denominator} avec une virgule ?`,
    prompt: [text(`${numerator}/${denominator}`)],
    answer,
    traps: [answer * 10, answer / 10, numerator, answer + 0.1],
  };
}

const PLACES = ['dixièmes', 'centièmes', 'millièmes'];

/** "Quel est le chiffre des centièmes de 4,582 ?" — all digits different. */
function digitOf(random: RandomSource): Question {
  const digits = sample(random, [1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
  const value = Number(`${at(digits, 0)}.${digits.slice(1).join('')}`);
  const place = randomInt(random, 0, 2);
  const digit = at(digits, place + 1);
  return {
    instruction: `Quel est le chiffre des ${at(PLACES, place)} de ${formatDecimal(value)} ?`,
    prompt: [text(formatDecimal(value))],
    answer: digit,
    traps: shuffle(random, digits).filter((other) => other !== digit),
  };
}

/** 3,5 · 3,45 · 3,385 · 3,09: the longest number is not the greatest. */
export function trickyDecimals(random: RandomSource): number[] {
  const whole = randomInt(random, 0, 9) * 1000;
  const tenths = randomInt(random, 3, 9);
  return [
    whole + tenths * 100,
    whole + (tenths - 1) * 100 + randomInt(random, 1, 9) * 10,
    whole + (tenths - 2) * 100 + randomInt(random, 0, 9) * 10 + randomInt(random, 1, 9),
    whole + randomInt(random, 1, 9) * 10,
  ].map(thousandths);
}

function greatest(random: RandomSource): Question {
  const numbers = trickyDecimals(random);
  const smallest = pick(random, [true, false]);
  const answer = smallest ? Math.min(...numbers) : Math.max(...numbers);
  return {
    instruction: smallest ? 'Quel est le plus petit nombre ?' : 'Quel est le plus grand nombre ?',
    prompt: [],
    answer,
    traps: numbers,
  };
}

/** 2,5 + 1,75: digits added without lining up the commas give 3,80 or 2. */
function addition(random: RandomSource): Question {
  // One then two decimals, never a round number: 2,5 + 1,75.
  const tenths = randomInt(random, 1, 8) * 10 + randomInt(random, 1, 9);
  const hundredths = randomInt(random, 1, 4) * 100 + randomInt(random, 0, 9) * 10 + randomInt(random, 1, 9);
  const answer = (tenths * 10 + hundredths) / 100;
  const wholes = Math.floor(tenths / 10) + Math.floor(hundredths / 100);
  return {
    instruction: `Combien font ${formatDecimal(tenths / 10)} + ${formatDecimal(hundredths / 100)} ?`,
    prompt: [text(`${formatDecimal(tenths / 10)} + ${formatDecimal(hundredths / 100)}`)],
    answer,
    traps: [
      wholes + ((tenths % 10) + (hundredths % 100)) / 100,
      (tenths + hundredths) / 100,
      answer + 0.1,
      answer - 0.1,
    ],
  };
}

/** 0,35 + ? = 1 → 0,65 (not 0,75: the nines rule). */
function complement(random: RandomSource): Question {
  const hundredths = randomInt(random, 11, 89);
  const answer = (100 - hundredths) / 100;
  return {
    instruction: `Combien faut-il ajouter à ${formatDecimal(hundredths / 100)} pour faire 1 ?`,
    prompt: [text(`${formatDecimal(hundredths / 100)} + ? = 1`)],
    answer,
    traps: [answer + 0.1, (110 - hundredths) / 100, 100 - hundredths, answer - 0.1],
  };
}

type Draw = (random: RandomSource) => Question;

/** Decimal fractions, digits, comparing, ordering (level 4), then additions and complements to 1. */
const CHOICE_LEVELS: Record<Exclude<Difficulty, 4>, { readonly draws: readonly Draw[]; readonly options: number }> = {
  1: { draws: [decimalFraction], options: 3 },
  2: { draws: [digitOf, decimalFraction], options: 4 },
  3: { draws: [greatest], options: 4 },
  5: { draws: [addition, complement], options: 4 },
};

const decimalOption = (value: number) => textOption(formatDecimal(value));

function choice(difficulty: Exclude<Difficulty, 4>, random: RandomSource): ChoiceExercise {
  const level = CHOICE_LEVELS[difficulty];
  const question = pick(random, level.draws)(random);
  const neighbours = [0.01, 0.2, 1].flatMap((delta) => [question.answer + delta, question.answer - delta]);
  const distractors = [...question.traps, ...neighbours].filter((value) => value > 0);
  return {
    kind: 'choice',
    instruction: question.instruction,
    prompt: question.prompt,
    options: buildOptions(random, decimalOption(question.answer), distractors.map(decimalOption), level.options),
    correctOptionId: formatDecimal(question.answer),
    subject: `${question.instruction} ${formatDecimal(question.answer)}`,
  };
}

/** Four tricky decimals to put in increasing order. */
function ordering(random: RandomSource): OrderExercise {
  const solution = trickyDecimals(random)
    .sort((a, b) => a - b)
    .map(formatDecimal);
  return {
    kind: 'order',
    instruction: 'Range les nombres du plus petit au plus grand.',
    prompt: [],
    solution,
    tiles: scramble(random, solution),
    separator: '<',
    subject: solution.join(' '),
  };
}

export const decimalsGenerator: ExerciseGenerator<ChoiceExercise | OrderExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise | OrderExercise {
    return difficulty === 4 ? ordering(random) : choice(difficulty, random);
  },
};
