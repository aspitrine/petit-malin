import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import { formatNumber } from '@/shared/lib/text';
import { symbol, text, type Visual } from '@/shared/visual/visual';

import { writtenNumber } from '../placeValue/placeValueGame';

interface Question {
  readonly instruction: string;
  readonly prompt: readonly Visual[];
  readonly caption?: string;
  readonly answer: ChoiceOption;
  readonly distractors: readonly ChoiceOption[];
}

const divisionPrompt = (dividend: number, divisor: number): Visual[] => [
  text(formatNumber(dividend)),
  symbol('divide'),
  text(divisor),
  symbol('equals'),
  symbol('unknown'),
];

const numbers = (values: readonly number[]): ChoiceOption[] => values.filter((value) => value > 0).map(writtenNumber);

/** 42 ÷ 6: the multiplication tables read backwards. */
function tables(random: RandomSource): Question {
  const divisor = randomInt(random, 2, 9);
  const quotient = randomInt(random, 2, 10);
  const dividend = divisor * quotient;
  return {
    instruction: `Combien font ${dividend} divisé par ${divisor} ?`,
    prompt: divisionPrompt(dividend, divisor),
    answer: numberOption(quotient),
    distractors: numbers([quotient + 1, quotient - 1, dividend - divisor, quotient + 2, quotient - 2]),
  };
}

const withRemainder = (quotient: number, rest: number): ChoiceOption => textOption(`${quotient} reste ${rest}`);

/** 47 ÷ 6 = 7 reste 5: a remainder too big, or a quotient one too many, are the classic mistakes. */
function remainder(random: RandomSource): Question {
  const divisor = randomInt(random, 3, 9);
  const quotient = randomInt(random, 3, 9);
  const rest = randomInt(random, 1, divisor - 1);
  const dividend = divisor * quotient + rest;
  return {
    instruction: `Dans ${dividend}, combien de fois ${divisor}, et combien reste-t-il ?`,
    prompt: divisionPrompt(dividend, divisor),
    answer: withRemainder(quotient, rest),
    distractors: [
      withRemainder(quotient - 1, rest + divisor),
      withRemainder(quotient + 1, divisor - rest),
      withRemainder(quotient, rest + 1),
      withRemainder(quotient, rest - 1),
    ],
  };
}

/** 252 ÷ 4 = 63, a three-digit number shared out; a zero is often lost in the quotient (412 ÷ 4 = 13). */
function longDivision(random: RandomSource): Question {
  const divisor = randomInt(random, 2, 9);
  const quotient = randomInt(random, Math.ceil(100 / divisor), Math.floor(999 / divisor));
  const dividend = divisor * quotient;
  const digits = String(quotient);
  return {
    instruction: `Combien font ${dividend} divisé par ${divisor} ?`,
    prompt: divisionPrompt(dividend, divisor),
    answer: writtenNumber(quotient),
    distractors: numbers([Number(digits.replace(/0/g, '')), quotient + 10, quotient - 10, quotient + 1, quotient - 1]),
  };
}

/** The first digit, the rest as zeros: 248 → 200. */
const roundedToFirstDigit = (value: number): number => {
  const power = 10 ** (String(Math.floor(value)).length - 1);
  return Math.round(value / power) * power;
};

/** "2 485 ÷ 7, c'est environ…": the order of magnitude, before computing. */
function estimate(random: RandomSource): Question {
  const divisor = randomInt(random, 3, 9);
  const dividend = randomInt(random, 120, 999) * divisor + randomInt(random, 0, divisor - 1);
  const answer = roundedToFirstDigit(dividend / divisor);
  return {
    instruction: `Sans poser la division, ${formatNumber(dividend)} divisé par ${divisor}, c'est environ…`,
    prompt: [text(`${formatNumber(dividend)} ÷ ${divisor}`)],
    answer: writtenNumber(answer),
    distractors: numbers([answer * 10, answer / 10, answer * 100]),
  };
}

interface Story {
  readonly text: (total: number, size: number) => string;
  readonly answer: (quotient: number, remainder: number) => number;
}

const STORIES: readonly Story[] = [
  {
    text: (total, size) =>
      `Le pâtissier range ${total} gâteaux par boîtes de ${size}. Combien de boîtes pleines a-t-il ?`,
    answer: (quotient) => quotient,
  },
  {
    text: (total, size) =>
      `${total} enfants partent en sortie, dans des voitures de ${size} places. Combien de voitures faut-il au minimum ?`,
    answer: (quotient) => quotient + 1,
  },
  {
    text: (total, size) => `On partage ${total} billes entre ${size} enfants. Combien de billes reste-t-il ?`,
    answer: (_, rest) => rest,
  },
];

/** Problems where the remainder matters: full boxes, enough cars, what is left over. */
function story(random: RandomSource): Question {
  const size = randomInt(random, 3, 9);
  const quotient = randomInt(random, 4, 25);
  const rest = randomInt(random, 1, size - 1);
  const total = size * quotient + rest;
  const chosen = pick(random, STORIES);
  const answer = chosen.answer(quotient, rest);
  return {
    instruction: chosen.text(total, size),
    prompt: [],
    answer: numberOption(answer),
    distractors: numbers([quotient, quotient + 1, rest, size - rest, quotient - 1].filter((value) => value !== answer)),
  };
}

type Draw = (random: RandomSource) => Question;

/** Tables, remainders, three-digit dividends, estimation, then problems (CM1 → CM2). */
export const DIVISION_LEVELS: Record<Difficulty, { readonly draws: readonly Draw[]; readonly options: number }> = {
  1: { draws: [tables], options: 3 },
  2: { draws: [remainder], options: 3 },
  3: { draws: [longDivision], options: 4 },
  4: { draws: [estimate], options: 3 },
  5: { draws: [story], options: 3 },
};

export const divisionGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = DIVISION_LEVELS[difficulty];
    const question = pick(random, level.draws)(random);
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      options: buildOptions(random, question.answer, question.distractors, level.options),
      correctOptionId: question.answer.id,
      subject: question.instruction,
    };
  },
};
