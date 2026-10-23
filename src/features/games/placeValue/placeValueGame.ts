import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import { pick, randomInt, sample, shuffle, type RandomSource } from '@/shared/lib/random';
import { counted, formatNumber } from '@/shared/lib/text';
import { baseTen, text, type PlaceValues } from '@/shared/visual/visual';

import { nearbyNumbers } from '../counting/countingGame';

export const valueOf = (places: PlaceValues): number =>
  places.thousands * 1000 + places.hundreds * 100 + places.tens * 10 + places.units;

/** Written with the thousands separator, read aloud as a plain number. */
export const writtenNumber = (value: number): ChoiceOption => ({
  ...numberOption(value),
  display: text(formatNumber(value)),
});

interface Question {
  readonly instruction: string;
  readonly prompt: ChoiceExercise['prompt'];
  readonly caption?: string;
  readonly answer: number;
  /** Mistakes children make with place value, before plain nearby numbers. */
  readonly traps: readonly number[];
  readonly writtenOptions: boolean;
}

/** Digits read in the wrong order, a forgotten zero, the pieces counted one by one. */
/** Hermes lacks `toReversed`: build the reversed string instead of mutating an array. */
export const reversed = (value: string): string => value.split('').reduce((result, char) => char + result, '');

function placeTraps(places: PlaceValues): number[] {
  const value = valueOf(places);
  const digits = String(value);
  return [
    Number(reversed(digits)),
    Number(digits.replace(/0/g, '')),
    places.thousands + places.hundreds + places.tens + places.units,
    value + 10,
    value - 10,
  ];
}

function material(places: PlaceValues): Question {
  return {
    instruction: 'Quel nombre est représenté ?',
    prompt: [baseTen(places)],
    answer: valueOf(places),
    traps: placeTraps(places),
    writtenOptions: true,
  };
}

interface Order {
  readonly key: keyof PlaceValues;
  readonly name: string;
  readonly single: string;
}

const ORDERS: readonly Order[] = [
  { key: 'units', name: 'unités', single: 'unité' },
  { key: 'tens', name: 'dizaines', single: 'dizaine' },
  { key: 'hundreds', name: 'centaines', single: 'centaine' },
];

/** "Quel est le chiffre des dizaines de 347 ?" — three different digits, so the answer is unambiguous. */
function digitOf(random: RandomSource): Question {
  const digits = sample(random, [1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
  const places: PlaceValues = { thousands: 0, hundreds: at(digits, 0), tens: at(digits, 1), units: at(digits, 2) };
  const order = pick(random, ORDERS);
  const number = valueOf(places);
  return {
    instruction: `Quel est le chiffre des ${order.name} de ${number} ?`,
    prompt: [text(number)],
    answer: places[order.key],
    traps: shuffle(random, [places.hundreds, places.tens, places.units]),
    writtenOptions: false,
  };
}

/** "5 unités, 3 centaines et 0 dizaine": the parts in any order, zeros included. */
function fromParts(random: RandomSource): Question {
  const places: PlaceValues = {
    thousands: 0,
    hundreds: randomInt(random, 1, 9),
    tens: pick(random, [0, randomInt(random, 1, 9)]),
    units: pick(random, [0, randomInt(random, 1, 9)]),
  };
  const parts = shuffle(random, ORDERS).map((order) => counted(places[order.key], order.single));
  const caption = `${parts.slice(0, -1).join(', ')} et ${at(parts, parts.length - 1)}`;
  return {
    instruction: 'Quel nombre est-ce ?',
    prompt: [],
    caption,
    answer: valueOf(places),
    traps: placeTraps(places),
    writtenOptions: true,
  };
}

/** "Combien y a-t-il de dizaines dans 2 345 ?" → 234 (CE2: number of tens, not the tens digit). */
function howMany(random: RandomSource): Question {
  const number = randomInt(random, 1001, 9999);
  const tensOrHundreds = pick(random, [
    { name: 'dizaines', size: 10 },
    { name: 'centaines', size: 100 },
  ]);
  const answer = Math.floor(number / tensOrHundreds.size);
  const digit = Math.floor(number / tensOrHundreds.size) % 10;
  return {
    instruction: `Combien y a-t-il de ${tensOrHundreds.name} en tout dans ${formatNumber(number)} ?`,
    prompt: [text(formatNumber(number))],
    answer,
    traps: [digit, answer + 1, Math.floor(number / (tensOrHundreds.size * 10))],
    writtenOptions: true,
  };
}

type Draw = (random: RandomSource) => Question;

const drawPlaces = (thousands: number, hundreds: number) => (random: RandomSource) =>
  material({
    thousands: randomInt(random, thousands === 0 ? 0 : 1, thousands),
    hundreds: randomInt(random, hundreds === 0 ? 0 : 1, hundreds),
    tens: randomInt(random, hundreds === 0 ? 1 : 0, 9),
    units: randomInt(random, 0, 9),
  });

/** Tens and units with material, then hundreds, then digits, then written parts, then thousands (CE1 → CE2). */
export const PLACE_VALUE_LEVELS: Record<Difficulty, { readonly draws: readonly Draw[]; readonly options: number }> = {
  1: { draws: [drawPlaces(0, 0)], options: 3 },
  2: { draws: [drawPlaces(0, 5)], options: 3 },
  3: { draws: [digitOf], options: 3 },
  4: { draws: [fromParts], options: 4 },
  5: { draws: [drawPlaces(3, 5), howMany], options: 4 },
};

export const placeValueGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = PLACE_VALUE_LEVELS[difficulty];
    const question = pick(random, level.draws)(random);
    const toOption = question.writtenOptions ? writtenNumber : numberOption;
    const distractors = [
      ...question.traps.filter((trap) => trap > 0 && trap !== question.answer),
      ...nearbyNumbers(question.answer, 3),
    ];
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      ...(question.caption === undefined ? {} : { caption: question.caption }),
      options: buildOptions(random, toOption(question.answer), distractors.map(toOption), level.options),
      correctOptionId: String(question.answer),
      subject: `${question.instruction} ${question.caption ?? ''} ${question.answer}`,
    };
  },
};
