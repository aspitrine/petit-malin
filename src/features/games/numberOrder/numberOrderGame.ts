import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, OrderExercise } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import { pick, randomInt, sample, scramble, type RandomSource } from '@/shared/lib/random';
import { formatNumber } from '@/shared/lib/text';

export type Direction = 'increasing' | 'decreasing';

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Distinct numbers in [min, max]. */
function distinct(random: RandomSource, count: number, min: number, max: number): number[] {
  const numbers = new Set<number>();
  while (numbers.size < count) numbers.add(randomInt(random, min, max));
  return [...numbers];
}

/** 34, 43, 38, 83: the same digits in other places, so the tens must be compared first. */
function swappedDigits(random: RandomSource): number[] {
  const digits = sample(random, DIGITS, 3);
  const [first, second, third] = [at(digits, 0), at(digits, 1), at(digits, 2)];
  return [first * 10 + second, second * 10 + first, first * 10 + third, third * 10 + first];
}

/** 305, 350, 503, 530, 35: a zero in every place. */
function withZeros(random: RandomSource): number[] {
  const pair = sample(random, DIGITS, 2);
  const [a, b] = [at(pair, 0), at(pair, 1)];
  return [a * 100 + b, a * 100 + b * 10, b * 100 + a, b * 100 + a * 10, a * 10 + b];
}

/** Four-digit numbers with the same thousands: only the hundreds, tens or units differ. */
function sameThousands(random: RandomSource): number[] {
  const thousands = randomInt(random, 1, 9) * 1000;
  return distinct(random, 5, 0, 999).map((rest) => thousands + rest);
}

interface NumberOrderLevel {
  readonly draw: (random: RandomSource) => number[];
  readonly directions: readonly Direction[];
}

/** Numbers below 100, then below 1 000 (CE1), then below 10 000 (CE2); "greatest first" from level 3. */
export const NUMBER_ORDER_LEVELS: Record<Difficulty, NumberOrderLevel> = {
  1: { draw: (random) => distinct(random, 3, 1, 99), directions: ['increasing'] },
  2: { draw: swappedDigits, directions: ['increasing'] },
  3: { draw: (random) => distinct(random, 4, 100, 999), directions: ['increasing', 'decreasing'] },
  4: { draw: withZeros, directions: ['increasing', 'decreasing'] },
  5: { draw: sameThousands, directions: ['increasing', 'decreasing'] },
};

const INSTRUCTIONS: Record<Direction, string> = {
  increasing: 'Range les nombres du plus petit au plus grand.',
  decreasing: 'Range les nombres du plus grand au plus petit.',
};

const SEPARATORS: Record<Direction, string> = { increasing: '<', decreasing: '>' };

export const numberOrderGenerator: ExerciseGenerator<OrderExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): OrderExercise {
    const level = NUMBER_ORDER_LEVELS[difficulty];
    const direction = pick(random, level.directions);
    const sorted = level.draw(random).sort((a, b) => (direction === 'increasing' ? a - b : b - a));
    const solution = sorted.map(formatNumber);
    return {
      kind: 'order',
      instruction: INSTRUCTIONS[direction],
      prompt: [],
      solution,
      tiles: scramble(random, solution),
      separator: SEPARATORS[direction],
      subject: solution.join(' '),
    };
  },
};
