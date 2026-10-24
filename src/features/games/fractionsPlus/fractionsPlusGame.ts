import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, sample, shuffle, type RandomSource } from '@/shared/lib/random';
import { formatDecimal } from '@/shared/lib/text';
import { numberLine, text } from '@/shared/visual/visual';

import { type Fraction, fractionName, fractionText } from '../fractions/fractionsGame';

const option = (value: Fraction): ChoiceOption => ({
  id: fractionText(value),
  display: text(fractionText(value)),
  accessibilityLabel: fractionName(value),
});

interface Question {
  readonly instruction: string;
  readonly prompt: ChoiceExercise['prompt'];
  readonly correct: ChoiceOption;
  readonly distractors: readonly ChoiceOption[];
  readonly options: number;
}

const value = ({ numerator, denominator }: Fraction): number => numerator / denominator;

/** Same denominator, some beyond 1: the biggest has the biggest numerator. */
function compare(random: RandomSource): Question {
  const denominator = pick(random, [3, 4, 5, 6, 8, 10]);
  const numerators = sample(
    random,
    Array.from({ length: denominator * 2 - 1 }, (_, index) => index + 1),
    3,
  ).sort((a, b) => b - a);
  const [biggest, ...others] = numerators.map((numerator) => ({ numerator, denominator }));
  return {
    instruction: 'Quelle fraction est la plus grande ?',
    prompt: [],
    correct: option(biggest ?? { numerator: 1, denominator }),
    distractors: others.map(option),
    options: 3,
  };
}

const COMPARED_TO_ONE = ['plus petite que 1', 'égale à 1', 'plus grande que 1'];

/** 7/4 is more than a whole: the numerator is bigger than the denominator. */
function comparedToOne(random: RandomSource): Question {
  const denominator = pick(random, [2, 3, 4, 5, 6, 8, 10]);
  const kind = pick(random, [0, 1, 2]);
  const numerator =
    kind === 0
      ? randomInt(random, 1, denominator - 1)
      : kind === 1
        ? denominator
        : randomInt(random, denominator + 1, denominator * 2);
  const answer = COMPARED_TO_ONE[kind] ?? 'égale à 1';
  return {
    instruction: 'Cette fraction est-elle plus petite, égale ou plus grande que 1 ?',
    prompt: [text(fractionText({ numerator, denominator }))],
    correct: textOption(answer),
    distractors: COMPARED_TO_ONE.filter((other) => other !== answer).map(textOption),
    options: 3,
  };
}

/** A graduated line from 0 to 2, cut in `denominator` parts per unit. */
function onTheLine(random: RandomSource): Question {
  const denominator = pick(random, [2, 3, 4, 5, 6]);
  const numerator = pick(
    random,
    Array.from({ length: denominator * 2 - 1 }, (_, index) => index + 1).filter((n) => n !== denominator),
  );
  const marked = { numerator, denominator };
  return {
    instruction: 'Quelle fraction montre la flèche ?',
    prompt: [numberLine({ min: 0, max: 2, step: 1 / denominator }, [0, 1, 2], value(marked))],
    correct: option(marked),
    distractors: shuffle(random, [
      { numerator: numerator + 1, denominator },
      { numerator: numerator - 1, denominator },
      { numerator: denominator, denominator: numerator },
      { numerator, denominator: denominator + 1 },
    ])
      .filter((trap) => trap.numerator > 0 && trap.denominator > 0 && fractionText(trap) !== fractionText(marked))
      .map(option),
    options: 4,
  };
}

/** 35/100 = 0,35 and back: decimal fractions. */
function decimalFraction(random: RandomSource): Question {
  const denominator = pick(random, [10, 100]);
  const numerator = denominator === 10 ? randomInt(random, 1, 29) : randomInt(random, 1, 299);
  const fractionValue = { numerator, denominator };
  const decimal = formatDecimal(numerator / denominator);
  const traps = [numerator / (denominator * 10), (numerator * 10) / denominator, numerator / (denominator / 10)]
    .map(formatDecimal)
    .filter((trap) => trap !== decimal);
  if (pick(random, [true, false])) {
    return {
      instruction: 'Écris cette fraction avec une virgule.',
      prompt: [text(fractionText(fractionValue))],
      correct: textOption(decimal),
      distractors: traps.map(textOption),
      options: 3,
    };
  }
  return {
    instruction: 'Quelle fraction décimale est égale à ce nombre ?',
    prompt: [text(decimal)],
    correct: option(fractionValue),
    distractors: [
      { numerator, denominator: denominator === 10 ? 100 : 10 },
      { numerator, denominator: denominator * 10 },
      { numerator: numerator * 10, denominator },
    ]
      .filter((trap) => value(trap) !== value(fractionValue))
      .map(option),
    options: 3,
  };
}

/** 2/7 + 3/7, or 1/2 = 2/4: sums with the same denominator and equivalent fractions. */
function sumOrEquivalent(random: RandomSource): Question {
  if (pick(random, [true, false])) {
    const denominator = pick(random, [5, 6, 7, 8, 9, 10]);
    const first = randomInt(random, 1, denominator - 2);
    const second = randomInt(random, 1, denominator - first - 1);
    const sum = { numerator: first + second, denominator };
    return {
      instruction: 'Calcule la somme.',
      prompt: [text(`${first}/${denominator} + ${second}/${denominator}`)],
      correct: option(sum),
      distractors: [
        { numerator: first + second, denominator: denominator * 2 },
        { numerator: first + second + 1, denominator },
        { numerator: first * second, denominator },
      ]
        .filter((trap) => fractionText(trap) !== fractionText(sum))
        .map(option),
      options: 3,
    };
  }
  const base = pick(random, [
    { numerator: 1, denominator: 2 },
    { numerator: 1, denominator: 3 },
    { numerator: 2, denominator: 3 },
    { numerator: 1, denominator: 4 },
    { numerator: 3, denominator: 4 },
    { numerator: 2, denominator: 5 },
  ]);
  const factor = randomInt(random, 2, 4);
  const equal = { numerator: base.numerator * factor, denominator: base.denominator * factor };
  return {
    instruction: `Quelle fraction est égale à ${fractionName(base)} ?`,
    prompt: [text(fractionText(base))],
    correct: option(equal),
    distractors: [
      { numerator: base.numerator + factor, denominator: base.denominator + factor },
      { numerator: base.numerator, denominator: base.denominator * factor },
      { numerator: base.numerator * factor, denominator: base.denominator },
    ]
      .filter((trap) => value(trap) !== value(base))
      .map(option),
    options: 3,
  };
}

const LEVELS: Record<Difficulty, (random: RandomSource) => Question> = {
  1: compare,
  2: comparedToOne,
  3: onTheLine,
  4: decimalFraction,
  5: sumOrEquivalent,
};

/** CM1–CM2: compare, against 1, on a line, decimal fractions, sums and equivalent fractions. */
export const fractionsPlusGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const question = LEVELS[difficulty](random);
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      options: buildOptions(random, question.correct, question.distractors, question.options),
      correctOptionId: question.correct.id,
      subject: `${question.instruction} ${question.correct.id} ${JSON.stringify(question.prompt)}`,
    };
  },
};
