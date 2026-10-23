import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import { formatNumber } from '@/shared/lib/text';
import { numberLine, text } from '@/shared/visual/visual';

export interface Line {
  readonly min: number;
  readonly max: number;
  /** Value of one graduation. */
  readonly step: number;
  readonly labels: readonly number[];
}

type DrawLine = (random: RandomSource) => Line;

const fromZero =
  (max: number, step: number, labels: readonly number[]): DrawLine =>
  () => ({ min: 0, max, step, labels });

/** A zoomed piece of line, "40 … 50", graduated in units (or tens): the start is not 0. */
const window =
  (span: number, step: number, maxStart: number): DrawLine =>
  (random) => {
    const min = randomInt(random, 1, maxStart / span) * span;
    return { min, max: min + span, step, labels: [min, min + span] };
  };

/** From 0 to 10, then 20, then 100 in tens, then zoomed windows, then 1 000 (CE1 → CE2). */
export const NUMBER_LINE_LEVELS: Record<Difficulty, readonly DrawLine[]> = {
  1: [fromZero(10, 1, [0, 5, 10])],
  2: [fromZero(20, 1, [0, 10, 20])],
  3: [fromZero(100, 10, [0, 50, 100])],
  4: [window(10, 1, 90)],
  5: [fromZero(1000, 100, [0, 500, 1000]), window(100, 10, 900)],
};

const writtenNumber = (value: number): ChoiceOption => ({ ...numberOption(value), display: text(formatNumber(value)) });

/** One graduation off, counted from the wrong end, or read with the wrong graduation value. */
export function lineTraps(line: Line, value: number): number[] {
  return [
    value + line.step,
    value - line.step,
    line.max - (value - line.min),
    line.min + (value - line.min) / line.step,
    value + 10 * line.step,
  ];
}

export const numberLineGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const line = pick(random, NUMBER_LINE_LEVELS[difficulty])(random);
    const ticks = (line.max - line.min) / line.step;
    // Never on a written label: the child must count graduations.
    const candidates = Array.from({ length: ticks - 1 }, (_, index) => line.min + (index + 1) * line.step).filter(
      (value) => !line.labels.includes(value),
    );
    const value = pick(random, candidates);
    const distractors = lineTraps(line, value).filter((trap) => trap >= 0 && trap !== value && Number.isInteger(trap));

    return {
      kind: 'choice',
      instruction: 'Quel nombre la flèche montre-t-elle ?',
      prompt: [numberLine(line, line.labels, value)],
      options: buildOptions(random, writtenNumber(value), distractors.map(writtenNumber), difficulty <= 2 ? 3 : 4),
      correctOptionId: String(value),
      subject: `${line.min} ${line.max} ${value}`,
    };
  },
};
