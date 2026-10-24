import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numbered } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { randomInt, sample, type RandomSource } from '@/shared/lib/random';
import { arrow, keyword, line, program, stacks, type ProgramLine, type Tint } from '@/shared/visual/visual';

import { executeCrane } from './cranePlayback';

export type CraneCommand =
  | { readonly op: 'take' }
  | { readonly op: 'drop' }
  | { readonly op: 'move'; readonly side: 'left' | 'right' }
  | { readonly op: 'repeat'; readonly times: number; readonly body: readonly CraneCommand[] };

export interface Yard {
  readonly stacks: readonly (readonly Tint[])[];
  readonly crane: number;
}

const take: CraneCommand = { op: 'take' };
const drop: CraneCommand = { op: 'drop' };
const toRight: CraneCommand = { op: 'move', side: 'right' };
const toLeft: CraneCommand = { op: 'move', side: 'left' };
const repeat = (times: number, ...body: readonly CraneCommand[]): CraneCommand => ({ op: 'repeat', times, body });

/** Runs the same physical sequence used by the animated correction. */
export function operate(yard: Yard, commands: readonly CraneCommand[]): Yard | null {
  return executeCrane(yard, commands, craneLines(commands))?.yard ?? null;
}

export function craneLines(commands: readonly CraneCommand[], indent = 0): ProgramLine[] {
  return commands.flatMap((command): ProgramLine[] => {
    switch (command.op) {
      case 'take':
        return [line(indent, keyword('prends'))];
      case 'drop':
        return [line(indent, keyword('pose'))];
      case 'move':
        return [line(indent, arrow(command.side))];
      case 'repeat':
        return [line(indent, keyword(`répète ${command.times} fois`)), ...craneLines(command.body, indent + 1)];
    }
  });
}

const yardKey = (yard: Yard): string => JSON.stringify(yard);

interface Plan {
  readonly correct: readonly CraneCommand[];
  readonly mistakes: readonly (readonly CraneCommand[])[];
}

const PLANS: Record<Difficulty, (random: RandomSource) => Plan> = {
  1: () => ({
    correct: [take, toRight, drop],
    mistakes: [
      [take, toRight, toRight, drop],
      [take, drop],
      [toRight, take, toLeft, drop],
      [toRight, take, toRight, drop],
    ],
  }),
  2: (random) => {
    const far = randomInt(random, 1, 2);
    const go = Array.from({ length: far }, () => toRight);
    const back = Array.from({ length: far }, () => toLeft);
    return {
      correct: [take, ...go, drop, ...back, take, toRight, drop],
      mistakes: [
        [take, ...go, drop, take, drop],
        [take, ...go, drop, ...back, take, ...go, drop],
        [take, ...go, drop, ...back, take, drop],
        [take, toRight, drop, toLeft, take, toRight, toRight, drop],
        [take, toRight, toRight, drop, toLeft, toLeft, take, toRight, drop],
      ],
    };
  },
  3: () => ({
    correct: [repeat(2, take, toRight, drop, toLeft)],
    mistakes: [
      [repeat(1, take, toRight, drop, toLeft)],
      [repeat(2, take, toRight, toRight, drop, toLeft, toLeft)],
      [repeat(3, take, toRight, drop, toLeft)],
      [repeat(2, take, toRight, drop)],
    ],
  }),
  4: () => ({
    correct: [repeat(2, take, toRight, toRight, drop, toLeft, toLeft), toRight, take, toLeft, drop],
    mistakes: [
      [repeat(2, take, toRight, toRight, drop, toLeft, toLeft)],
      [repeat(1, take, toRight, toRight, drop, toLeft, toLeft), toRight, take, toLeft, drop],
      [repeat(2, take, toRight, drop, toLeft), toRight, take, toLeft, drop],
      [repeat(3, take, toRight, toRight, drop, toLeft, toLeft), toRight, take, toLeft, drop],
    ],
  }),
  5: () => ({
    correct: [repeat(3, take, toRight, drop, toLeft)],
    mistakes: [
      [repeat(2, take, toRight, drop, toLeft)],
      [repeat(3, take, toRight, toRight, drop, toLeft, toLeft)],
      [repeat(2, take, toRight, toRight, drop, toLeft, toLeft)],
      [repeat(1, take, toRight, drop, toLeft)],
    ],
  }),
};

const COLORS: readonly Tint[] = ['red', 'blue', 'yellow', 'green', 'purple'];

function startYard(random: RandomSource, difficulty: Difficulty): Yard {
  const crates = sample(random, COLORS, difficulty >= 3 ? 3 : 2);
  const columns: Tint[][] = [crates, [], []];
  if (difficulty >= 4)
    columns[1] = sample(
      random,
      COLORS.filter((tint) => !crates.includes(tint)),
      1,
    );
  return { stacks: columns, crane: 0 };
}

const yardOption = (yard: Yard): ChoiceOption => ({
  id: yardKey(yard),
  display: stacks(yard.stacks, yard.crane),
  accessibilityLabel: 'des piles de caisses',
});

/** Cargo-Bot: the crane moves crates; the child predicts the piles, and at level 5 reads the program back. */
export const craneGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const yard = startYard(random, difficulty);
    const plan = PLANS[difficulty](random);
    const execution = executeCrane(yard, plan.correct, craneLines(plan.correct));
    if (!execution) throw new Error('Impossible crane plan');
    const result = execution.yard;
    const valid = plan.mistakes
      .map((mistake) => ({ mistake, yard: operate(yard, mistake) }))
      .filter((entry): entry is { mistake: readonly CraneCommand[]; yard: Yard } => entry.yard !== null)
      .filter((entry) => yardKey(entry.yard) !== yardKey(result));
    if (difficulty === 5) {
      const correct: ChoiceOption = {
        id: yardKey(result),
        display: program(craneLines(plan.correct)),
        accessibilityLabel: 'un programme',
      };
      const options = buildOptions(
        random,
        correct,
        valid.map((entry) => ({
          id: yardKey(entry.yard),
          display: program(craneLines(entry.mistake)),
          accessibilityLabel: 'un programme',
        })),
        3,
      );
      return {
        kind: 'choice',
        instruction: 'Quel programme passe du premier dessin au second ?',
        prompt: [stacks(yard.stacks, yard.crane), stacks(result.stacks, result.crane)],
        options: numbered(options, 'Programme'),
        correctOptionId: correct.id,
        correction: execution.frames,
        subject: yardKey(yard),
      };
    }
    const correct = yardOption(result);
    const options = buildOptions(
      random,
      correct,
      valid.map((entry) => yardOption(entry.yard)),
      3,
    );
    return {
      kind: 'choice',
      instruction: 'La grue suit le programme. Que voit-on à la fin ?',
      prompt: [program(craneLines(plan.correct)), stacks(yard.stacks, yard.crane)],
      options: numbered(options, 'Piles'),
      correctOptionId: correct.id,
      correction: execution.frames,
      subject: yardKey(yard),
    };
  },
};
