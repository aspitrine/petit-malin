import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import { symbol, text, type Visual } from '@/shared/visual/visual';

import { nearbyNumbers } from '../counting/countingGame';

export interface Question {
  readonly instruction: string;
  readonly prompt: readonly Visual[];
  readonly answer: number;
  /** Wrong answers a child typically gives, before plain nearby numbers. */
  readonly traps: readonly number[];
}

/** "7 + ? = 10" */
function complement(part: number, whole: number, traps: readonly number[] = []): Question {
  return {
    instruction: `Combien faut-il ajouter à ${part} pour faire ${whole} ?`,
    prompt: [text(part), symbol('plus'), symbol('unknown'), symbol('equals'), text(whole)],
    answer: whole - part,
    traps,
  };
}

function double(value: number): Question {
  return {
    instruction: `Quel est le double de ${value} ?`,
    prompt: [text(value), symbol('plus'), text(value), symbol('equals'), symbol('unknown')],
    answer: value * 2,
    traps: [value + 2, value],
  };
}

function half(value: number): Question {
  return {
    instruction: `Quelle est la moitié de ${value} ?`,
    prompt: [text(value), symbol('divide'), text(2), symbol('equals'), symbol('unknown')],
    answer: value / 2,
    traps: [value - 2, value * 2],
  };
}

function times(value: number, factor: 10 | 100): Question {
  const answer = value * factor;
  return {
    instruction: `Combien font ${value} fois ${factor} ?`,
    prompt: [text(value), symbol('times'), text(factor), symbol('equals'), symbol('unknown')],
    answer,
    // "34 × 10 = 304" (the zero in the middle) or a zero too many / too few.
    traps: [Number(`${Math.floor(value / 10)}0${value % 10}`), answer * 10, value * (factor === 10 ? 100 : 10)],
  };
}

function divideByTen(value: number): Question {
  const answer = value / 10;
  return {
    instruction: `Combien font ${value} divisé par 10 ?`,
    prompt: [text(value), symbol('divide'), text(10), symbol('equals'), symbol('unknown')],
    answer,
    traps: [value / 100, value, answer + 10].filter(Number.isInteger),
  };
}

type Draw = (random: RandomSource) => Question;

/** Complements to 10, then doubles and halves, then complements to 100, then ×10 / ×100 (CE1 → CE2). */
export const MENTAL_MATH_LEVELS: Record<Difficulty, readonly Draw[]> = {
  1: [(random) => complement(randomInt(random, 1, 9), 10)],
  2: [(random) => double(randomInt(random, 2, 10)), (random) => half(randomInt(random, 2, 10) * 2)],
  3: [
    (random) => {
      const part = randomInt(random, 11, 89);
      const ten = Math.ceil(part / 10) * 10;
      return part % 10 === 0 ? complement(part, part + 10) : complement(part, ten);
    },
    (random) => complement(randomInt(random, 1, 9) * 10, 100),
  ],
  4: [
    (random) => {
      const part = randomInt(random, 11, 89);
      // "63 + 47 = 100": counting 10 instead of 9 tens gives 47 + 10.
      return complement(part, 100, [100 - part + 10, 100 - part - 10]);
    },
    (random) => double(randomInt(random, 11, 50)),
    (random) => half(randomInt(random, 6, 50) * 2),
  ],
  5: [
    (random) => times(randomInt(random, 11, 99), 10),
    (random) => times(randomInt(random, 2, 9), 100),
    (random) => divideByTen(randomInt(random, 2, 99) * 10),
  ],
};

export const mentalMathGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const question = pick(random, MENTAL_MATH_LEVELS[difficulty])(random);
    const distractors = [...question.traps.filter((trap) => trap > 0), ...nearbyNumbers(question.answer, 3)];
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      options: buildOptions(random, numberOption(question.answer), distractors.map(numberOption), 4),
      correctOptionId: String(question.answer),
      subject: question.instruction,
    };
  },
};
