import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import { formatDecimal } from '@/shared/lib/text';

/** A unit and its size in the base unit of its quantity (metre, gram, litre). */
export interface Unit {
  readonly symbol: string;
  /** Read aloud: "kilomètres". */
  readonly name: string;
  readonly size: number;
}

const unit = (symbol: string, name: string, size: number): Unit => ({ symbol, name, size });

export const KM = unit('km', 'kilomètres', 1000);
export const HM = unit('hm', 'hectomètres', 100);
export const DAM = unit('dam', 'décamètres', 10);
export const M = unit('m', 'mètres', 1);
export const DM = unit('dm', 'décimètres', 0.1);
export const CM = unit('cm', 'centimètres', 0.01);
export const MM = unit('mm', 'millimètres', 0.001);
export const T = unit('t', 'tonnes', 1_000_000);
export const KG = unit('kg', 'kilogrammes', 1000);
export const G = unit('g', 'grammes', 1);
export const L = unit('L', 'litres', 1);
export const CL = unit('cL', 'centilitres', 0.01);
export const ML = unit('mL', 'millilitres', 0.001);

const UNITS = [KM, HM, DAM, M, DM, CM, MM, T, KG, G, L, CL, ML];

/** "2 m 35 cm = … cm" → "2 mètres 35 centimètres font combien de centimètres ?" */
export function spokenConversion(caption: string): string {
  const words = caption
    .split(' ')
    .map((word) => UNITS.find((candidate) => candidate.symbol === word)?.name ?? word)
    .join(' ');
  return `${words.replace('= …', 'font combien de')} ?`;
}

/** A conversion from a bigger unit to a smaller one. */
type Pair = readonly [Unit, Unit];

/** How many `small` in one `big` (1 m = 100 cm), rounded to stay clear of floating noise. */
export const ratio = ([big, small]: Pair): number => Math.round(big.size / small.size);

interface Question {
  readonly caption: string;
  readonly answer: number;
  readonly unit: Unit;
  /** The ratio misread by one or two zeros, the parts glued together… */
  readonly traps: readonly number[];
}

/** "3 m = … cm" → 300. */
function downwards(random: RandomSource, pairs: readonly Pair[]): Question {
  const pair = pick(random, pairs);
  const value = randomInt(random, 2, 9);
  const factor = ratio(pair);
  const answer = value * factor;
  return {
    caption: `${value} ${pair[0].symbol} = … ${pair[1].symbol}`,
    answer,
    unit: pair[1],
    traps: [answer / 10, answer * 10, value + factor, answer / 100, answer * 100],
  };
}

/** "3 000 g = … kg" → 3. */
function upwards(random: RandomSource, pairs: readonly Pair[]): Question {
  const pair = pick(random, pairs);
  const answer = randomInt(random, 2, 9);
  const factor = ratio(pair);
  const value = answer * factor;
  return {
    caption: `${formatDecimal(value)} ${pair[1].symbol} = … ${pair[0].symbol}`,
    answer,
    unit: pair[0],
    traps: [answer * 10, value * factor, answer * 100, value],
  };
}

/** "2 m 35 cm = … cm" → 235 (not 2 035, nor 37); "3 kg 25 g = … g" → 3 025 (not 325). */
function mixed(random: RandomSource, pairs: readonly Pair[]): Question {
  const pair = pick(random, pairs);
  const factor = ratio(pair);
  const whole = randomInt(random, 2, 9);
  const part = randomInt(random, 1, factor - 1);
  const answer = whole * factor + part;
  return {
    caption: `${whole} ${pair[0].symbol} ${part} ${pair[1].symbol} = … ${pair[1].symbol}`,
    answer,
    unit: pair[1],
    // 3 kg 25 g read as 325 g, 2 m 35 cm as 2 035 cm.
    traps: [Number(`${whole}${part}`), Number(`${whole}0${part}`), whole + part, answer + factor],
  };
}

/** "250 cm = … m" → 2,5. */
function toDecimal(random: RandomSource, pairs: readonly Pair[]): Question {
  const pair = pick(random, pairs);
  const factor = ratio(pair);
  const value = randomInt(random, 2, 9) * factor + randomInt(random, 1, 9) * (factor / 10);
  const answer = value / factor;
  return {
    caption: `${formatDecimal(value)} ${pair[1].symbol} = … ${pair[0].symbol}`,
    answer,
    unit: pair[0],
    traps: [answer * 10, answer / 10, Math.floor(answer) + (value % factor) / 1000, value / 10],
  };
}

type Draw = (random: RandomSource) => Question;

const LENGTHS: readonly Pair[] = [
  [M, CM],
  [KM, M],
  [CM, MM],
];
const MASSES_AND_VOLUMES: readonly Pair[] = [
  [KG, G],
  [L, CL],
  [L, ML],
  [T, KG],
];
const WHOLE_TABLE: readonly Pair[] = [
  [DAM, M],
  [HM, M],
  [M, DM],
  [DM, CM],
  [M, MM],
  [KM, CM],
];
const THOUSANDS: readonly Pair[] = [
  [KM, M],
  [KG, G],
  [L, ML],
];
const HUNDREDS: readonly Pair[] = [
  [M, CM],
  [L, CL],
];

/** Lengths, then masses and volumes, then two units at once, then the whole table, then decimals (CM1 → CM2). */
export const CONVERSION_LEVELS: Record<Difficulty, { readonly draws: readonly Draw[]; readonly options: number }> = {
  1: { draws: [(random) => downwards(random, LENGTHS)], options: 3 },
  2: { draws: [(random) => downwards(random, MASSES_AND_VOLUMES)], options: 3 },
  3: { draws: [(random) => mixed(random, [...HUNDREDS, ...THOUSANDS])], options: 4 },
  4: {
    draws: [(random) => downwards(random, WHOLE_TABLE), (random) => upwards(random, [...LENGTHS, ...WHOLE_TABLE])],
    options: 4,
  },
  5: { draws: [(random) => toDecimal(random, [...HUNDREDS, ...THOUSANDS])], options: 4 },
};

const amountOption = (value: number, of: Unit) => textOption(`${formatDecimal(value)} ${of.symbol}`);

export const conversionsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = CONVERSION_LEVELS[difficulty];
    const question = pick(random, level.draws)(random);
    const correct = amountOption(question.answer, question.unit);
    const neighbours = [1, 2, 3].map((delta) => question.answer + delta);
    return {
      kind: 'choice',
      instruction: 'Complète la conversion.',
      speech: `Complète la conversion. ${spokenConversion(question.caption)}`,
      prompt: [],
      caption: question.caption,
      options: buildOptions(
        random,
        correct,
        [...question.traps, ...neighbours]
          .filter((value) => value > 0)
          .map((value) => amountOption(value, question.unit)),
        level.options,
      ),
      correctOptionId: correct.id,
      subject: question.caption,
    };
  },
};
