import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, shuffle, type RandomSource } from '@/shared/lib/random';
import { picture, symbol, text, type Operator, type Visual } from '@/shared/visual/visual';

import { COUNTABLES, nearbyNumbers } from '../counting/countingGame';

export type Operation = 'addition' | 'subtraction';

interface ArithmeticLevel {
  readonly operations: readonly Operation[];
  readonly max: number;
  /** Concrete objects before abstract numbers, as in Montessori material. */
  readonly visual: boolean;
  readonly options: number;
}

export const ARITHMETIC_LEVELS: Record<Difficulty, ArithmeticLevel> = {
  1: { operations: ['addition'], max: 5, visual: true, options: 3 },
  2: { operations: ['addition'], max: 10, visual: true, options: 3 },
  3: { operations: ['addition', 'subtraction'], max: 10, visual: true, options: 3 },
  4: { operations: ['addition', 'subtraction'], max: 20, visual: false, options: 4 },
  5: { operations: ['addition', 'subtraction'], max: 100, visual: false, options: 4 },
};

const OPERATORS: Record<Operation, { readonly symbol: Operator; readonly word: string }> = {
  addition: { symbol: 'plus', word: 'plus' },
  subtraction: { symbol: 'minus', word: 'moins' },
};

export interface Operands {
  readonly left: number;
  readonly right: number;
  readonly result: number;
}

/** Operands are at least 1 and the result never exceeds `max` nor goes below 1. */
export function drawOperands(random: RandomSource, operation: Operation, max: number): Operands {
  if (operation === 'addition') {
    const result = randomInt(random, 2, max);
    const left = randomInt(random, 1, result - 1);
    return { left, right: result - left, result };
  }
  const left = randomInt(random, 2, max);
  const right = randomInt(random, 1, left - 1);
  return { left, right, result: left - right };
}

export const arithmeticGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = ARITHMETIC_LEVELS[difficulty];
    const operation = pick(random, level.operations);
    const { left, right, result } = drawOperands(random, operation, level.max);
    const thing = pick(random, COUNTABLES);
    const show = (value: number): Visual => (level.visual ? picture(thing.picture, value) : text(value));
    const operator = OPERATORS[operation];

    return {
      kind: 'choice',
      instruction: `Combien font ${left} ${operator.word} ${right} ?`,
      prompt: [show(left), symbol(operator.symbol), show(right), symbol('equals'), symbol('unknown')],
      options: buildOptions(
        random,
        numberOption(result),
        shuffle(random, nearbyNumbers(result, 3)).map(numberOption),
        level.options,
      ),
      correctOptionId: String(result),
    };
  },
};
