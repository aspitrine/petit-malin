import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import { pick, randomInt, sample, type RandomSource } from '@/shared/lib/random';
import { fraction, text, type FractionShape } from '@/shared/visual/visual';

import { COUNTABLES } from '../counting/countingGame';

export interface Fraction {
  readonly numerator: number;
  readonly denominator: number;
}

const DENOMINATOR_NAMES: Record<number, readonly [string, string]> = {
  2: ['demi', 'demis'],
  3: ['tiers', 'tiers'],
  4: ['quart', 'quarts'],
  5: ['cinquième', 'cinquièmes'],
  6: ['sixième', 'sixièmes'],
  8: ['huitième', 'huitièmes'],
  10: ['dixième', 'dixièmes'],
};

const DENOMINATORS = Object.keys(DENOMINATOR_NAMES).map(Number);

/** "un quart", "trois quarts": how the fraction is read aloud. */
export function fractionName({ numerator, denominator }: Fraction): string {
  const [singular, plural] = DENOMINATOR_NAMES[denominator] ?? [`sur ${denominator}`, `sur ${denominator}`];
  return numerator === 1 ? `un ${singular}` : `${numerator} ${plural}`;
}

export const fractionText = ({ numerator, denominator }: Fraction): string => `${numerator}/${denominator}`;

const writtenOption = (value: Fraction): ChoiceOption => ({
  id: fractionText(value),
  display: text(fractionText(value)),
  accessibilityLabel: fractionName(value),
});

const drawnOption = (shape: FractionShape, value: Fraction): ChoiceOption => ({
  id: fractionText(value),
  display: fraction(shape, value.denominator, value.numerator),
  accessibilityLabel: fractionName(value),
});

interface Question {
  readonly instruction: string;
  readonly prompt: ChoiceExercise['prompt'];
  readonly correct: ChoiceOption;
  readonly distractors: readonly ChoiceOption[];
}

/** The coloured and the white parts swapped, the fraction upside down, the parts counted wrong. */
function fractionTraps({ numerator, denominator }: Fraction): Fraction[] {
  return [
    { numerator: denominator - numerator, denominator },
    { numerator, denominator: denominator - numerator },
    { numerator, denominator: denominator + 1 },
    { numerator: numerator + 1, denominator },
    { numerator, denominator: denominator - 1 },
  ].filter((trap) => trap.numerator > 0 && trap.denominator > 1 && trap.numerator < trap.denominator);
}

/** "Quelle part est coloriée ?" on a drawing. */
function readFraction(random: RandomSource, unit: boolean, shape: FractionShape): Question {
  const denominator = pick(random, unit ? [2, 3, 4] : [3, 4, 5, 6, 8]);
  const value = { numerator: unit ? 1 : randomInt(random, 2, denominator - 1), denominator };
  return {
    instruction: 'Quelle part de la figure est coloriée ?',
    prompt: [fraction(shape, denominator, value.numerator)],
    correct: writtenOption(value),
    distractors: [...fractionTraps(value), ...DENOMINATORS.map((d) => ({ numerator: 1, denominator: d }))].map(
      writtenOption,
    ),
  };
}

/** "Montre trois quarts": the drawings are the answers. */
function drawFraction(random: RandomSource): Question {
  const denominator = pick(random, [3, 4, 5, 6]);
  const value = { numerator: randomInt(random, 1, denominator - 1), denominator };
  const shape = pick(random, ['disc', 'bar'] satisfies FractionShape[]);
  return {
    instruction: `Quelle figure montre ${fractionName(value)} ?`,
    prompt: [text(fractionText(value))],
    correct: drawnOption(shape, value),
    distractors: fractionTraps(value).map((trap) => drawnOption(shape, trap)),
  };
}

/** "Le quart de 12 pommes": a fraction of a quantity (sharing in equal parts). */
function partOf(random: RandomSource): Question {
  const denominator = pick(random, [2, 3, 4, 5]);
  const share = randomInt(random, 2, 6);
  const total = denominator * share;
  const thing = pick(random, COUNTABLES);
  const name = denominator === 2 ? 'la moitié' : `le ${fractionName({ numerator: 1, denominator }).slice(3)}`;
  return {
    instruction: `Combien font ${name} de ${total} ${thing.name} ?`,
    prompt: [text(`1/${denominator} de ${total}`)],
    correct: numberOption(share),
    distractors: [total - share, share + 1, share - 1, total * denominator, share * 2]
      .filter((n) => n > 0)
      .map(numberOption),
  };
}

/** Same numerator or same denominator: which fraction is the biggest? */
function compare(random: RandomSource): Question {
  const sameDenominator = pick(random, [true, false]);
  const pair = sample(random, sameDenominator ? [1, 2, 3, 4, 5] : [2, 3, 4, 5, 6, 8], 2).sort((x, y) => x - y);
  const [small, big] = [at(pair, 0), at(pair, 1)];
  // 1/2 > 1/8: with the same numerator, more parts means smaller parts.
  const [biggest, smallest]: readonly [Fraction, Fraction] = sameDenominator
    ? [
        { numerator: big, denominator: 6 },
        { numerator: small, denominator: 6 },
      ]
    : [
        { numerator: 1, denominator: small },
        { numerator: 1, denominator: big },
      ];
  return {
    instruction: 'Quelle fraction est la plus grande ?',
    prompt: [],
    correct: writtenOption(biggest),
    distractors: [writtenOption(smallest)],
  };
}

type Draw = (random: RandomSource) => Question;

/** Unit fractions, then any fraction, then drawing it, then a fraction of a quantity, then comparing (CE1 → CE2). */
export const FRACTION_LEVELS: Record<Difficulty, { readonly draw: Draw; readonly options: number }> = {
  1: { draw: (random) => readFraction(random, true, 'disc'), options: 3 },
  2: {
    draw: (random) => readFraction(random, false, pick(random, ['disc', 'bar'] satisfies FractionShape[])),
    options: 4,
  },
  3: { draw: drawFraction, options: 3 },
  4: { draw: partOf, options: 4 },
  5: { draw: compare, options: 2 },
};

export const fractionsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = FRACTION_LEVELS[difficulty];
    const question = level.draw(random);
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      options: buildOptions(random, question.correct, question.distractors, level.options),
      correctOptionId: question.correct.id,
      subject: `${question.instruction} ${question.correct.id}`,
    };
  },
};
