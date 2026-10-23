import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, shuffle, type RandomSource } from '@/shared/lib/random';
import { formatDecimal } from '@/shared/lib/text';
import { symbol, text, type Visual } from '@/shared/visual/visual';

interface Question {
  readonly instruction: string;
  readonly prompt: readonly Visual[];
  readonly answer: number;
  /** Wrong answers a child typically gives, before plain neighbours. */
  readonly traps: readonly number[];
}

const operation = (left: number, operator: 'times' | 'divide', right: number): Visual[] => [
  text(formatDecimal(left)),
  symbol(operator),
  text(right),
  symbol('equals'),
  symbol('unknown'),
];

/** 4 500 ÷ 100 = 45, 37 ÷ 10 = 3,7: the digits move, the comma appears. */
function divideByPower(random: RandomSource): Question {
  const divisor = pick(random, [10, 100]);
  const value = divisor === 10 ? randomInt(random, 11, 999) : randomInt(random, 101, 9999);
  const answer = value / divisor;
  return {
    instruction: `Combien font ${formatDecimal(value)} divisé par ${divisor} ?`,
    prompt: operation(value, 'divide', divisor),
    answer,
    traps: [answer * 10, answer / 10, value * divisor, Math.floor(answer)],
  };
}

/** n × 5 = n × 10 ÷ 2; n × 25 = n × 100 ÷ 4. */
function timesFiveOrTwentyFive(random: RandomSource): Question {
  const factor = pick(random, [5, 25]);
  const value = factor === 5 ? randomInt(random, 12, 98) : randomInt(random, 2, 24) * 2;
  const answer = value * factor;
  return {
    instruction: `Combien font ${value} fois ${factor} ?`,
    prompt: operation(value, 'times', factor),
    answer,
    traps: [value * factor * 2, (value * factor) / 2, value * (factor === 5 ? 10 : 100), answer + factor],
  };
}

/** 43 × 11 = 473 (4, 4 + 3, 3); n × 9 = n × 10 − n. */
function timesElevenOrNine(random: RandomSource): Question {
  const factor = pick(random, [11, 9]);
  const value = randomInt(random, 12, 89);
  const answer = value * factor;
  const tens = Math.floor(value / 10);
  const units = value % 10;
  return {
    instruction: `Combien font ${value} fois ${factor} ?`,
    prompt: operation(value, 'times', factor),
    answer,
    traps:
      factor === 11
        ? [Number(`${tens}${(tens + units) % 10}${units}`), value * 10, answer + 10, answer - 10]
        : [value * 10 + value, value * 10 - 9, answer + 10, answer - 9],
  };
}

const plain = (value: number) => textOption(formatDecimal(value));

/** "Lequel est un multiple de 7 ?" — the others are one off, or multiples of a neighbour table. */
function multipleOf(random: RandomSource): Question {
  const table = randomInt(random, 6, 9);
  const answer = table * randomInt(random, 4, 12);
  const others = [answer + 1, answer - 1, answer + 2, (table - 1) * randomInt(random, 4, 12), answer + table + 1];
  return {
    instruction: `Lequel est un multiple de ${table} ?`,
    prompt: [],
    answer,
    traps: others.filter((value) => value % table !== 0),
  };
}

/** Divisible by 3 or 9: the sum of the digits; by 4: the last two digits. */
function divisibleBy(random: RandomSource): Question {
  const divisor = pick(random, [3, 4, 9]);
  const answer = divisor * randomInt(random, Math.ceil(100 / divisor), Math.floor(999 / divisor));
  const candidates = shuffle(
    random,
    Array.from({ length: 30 }, (_, index) => answer - 15 + index),
  );
  return {
    instruction: `Lequel est divisible par ${divisor} ?`,
    prompt: [],
    answer,
    traps: candidates.filter((value) => value % divisor !== 0 && value >= 100),
  };
}

type Draw = (random: RandomSource) => Question;

/** ÷10 and ÷100, then ×5 and ×25, then ×11 and ×9, then multiples, then divisibility rules (CM1 → CM2). */
export const MENTAL_MATH_PLUS_LEVELS: Record<
  Difficulty,
  { readonly draws: readonly Draw[]; readonly options: number }
> = {
  1: { draws: [divideByPower], options: 3 },
  2: { draws: [timesFiveOrTwentyFive], options: 4 },
  3: { draws: [timesElevenOrNine], options: 4 },
  4: { draws: [multipleOf], options: 4 },
  5: { draws: [divisibleBy], options: 4 },
};

export const mentalMathPlusGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = MENTAL_MATH_PLUS_LEVELS[difficulty];
    const question = pick(random, level.draws)(random);
    const neighbours = [1, 2, 3].flatMap((delta) => [question.answer + delta, question.answer - delta]);
    const isQuiz = question.prompt.length === 0;
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      options: buildOptions(
        random,
        plain(question.answer),
        // A "which one is…" question must not offer a neighbour that also fits.
        (isQuiz ? question.traps : [...question.traps, ...neighbours]).filter((value) => value > 0).map(plain),
        level.options,
      ),
      correctOptionId: formatDecimal(question.answer),
      subject: `${question.instruction} ${question.answer}`,
    };
  },
};
