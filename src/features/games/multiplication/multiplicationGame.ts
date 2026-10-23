import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, shuffle, type RandomSource } from '@/shared/lib/random';
import { groups, picture, symbol, text, type Visual } from '@/shared/visual/visual';

import { COUNTABLES, nearbyNumbers } from '../counting/countingGame';

export type GroupOperation = 'multiplication' | 'division';

interface GroupLevel {
  readonly operations: readonly GroupOperation[];
  /** Range of the number of groups (multiplier or divisor). */
  readonly groups: { readonly min: number; readonly max: number };
  /** Range of items per group (multiplicand or quotient). */
  readonly perGroup: { readonly min: number; readonly max: number };
  /** Concrete groups of objects before abstract tables. */
  readonly visual: boolean;
  readonly options: number;
}

/**
 * Multiplication is introduced as repeated addition ("3 baskets of 2 apples"),
 * division as fair sharing ("share 6 apples in 3 baskets"), as with Montessori bead material.
 */
export const GROUP_LEVELS: Record<Difficulty, GroupLevel> = {
  1: {
    operations: ['multiplication'],
    groups: { min: 2, max: 3 },
    perGroup: { min: 1, max: 3 },
    visual: true,
    options: 3,
  },
  2: {
    operations: ['multiplication', 'division'],
    groups: { min: 2, max: 4 },
    perGroup: { min: 2, max: 5 },
    visual: true,
    options: 3,
  },
  3: {
    operations: ['multiplication'],
    groups: { min: 2, max: 5 },
    perGroup: { min: 1, max: 10 },
    visual: false,
    options: 4,
  },
  4: {
    operations: ['multiplication', 'division'],
    groups: { min: 2, max: 5 },
    perGroup: { min: 2, max: 10 },
    visual: false,
    options: 4,
  },
  5: {
    operations: ['multiplication', 'division'],
    groups: { min: 2, max: 10 },
    perGroup: { min: 2, max: 10 },
    visual: false,
    options: 4,
  },
};

export interface GroupFact {
  readonly groups: number;
  readonly perGroup: number;
  readonly total: number;
}

export function drawFact(random: RandomSource, level: GroupLevel): GroupFact {
  const count = randomInt(random, level.groups.min, level.groups.max);
  const perGroup = randomInt(random, level.perGroup.min, level.perGroup.max);
  return { groups: count, perGroup, total: count * perGroup };
}

interface Question {
  readonly instruction: string;
  readonly prompt: Visual[];
  readonly answer: number;
}

function multiplication(fact: GroupFact, level: GroupLevel, thing: (typeof COUNTABLES)[number]): Question {
  return {
    instruction: level.visual
      ? `${fact.groups} paniers de ${fact.perGroup} ${thing.name}. Combien de ${thing.name} en tout ?`
      : `Combien font ${fact.groups} fois ${fact.perGroup} ?`,
    prompt: level.visual
      ? [groups(thing.picture, fact.groups, fact.perGroup), symbol('equals'), symbol('unknown')]
      : [text(fact.groups), symbol('times'), text(fact.perGroup), symbol('equals'), symbol('unknown')],
    answer: fact.total,
  };
}

function division(fact: GroupFact, level: GroupLevel, thing: (typeof COUNTABLES)[number]): Question {
  return {
    instruction: level.visual
      ? `On partage ${fact.total} ${thing.name} dans ${fact.groups} paniers. Combien dans chaque panier ?`
      : `Combien font ${fact.total} divisé par ${fact.groups} ?`,
    prompt: level.visual
      ? [
          picture(thing.picture, fact.total),
          symbol('divide'),
          picture('basket', fact.groups),
          symbol('equals'),
          symbol('unknown'),
        ]
      : [text(fact.total), symbol('divide'), text(fact.groups), symbol('equals'), symbol('unknown')],
    answer: fact.perGroup,
  };
}

const QUESTIONS: Record<GroupOperation, typeof multiplication> = { multiplication, division };

export const multiplicationGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = GROUP_LEVELS[difficulty];
    const operation = pick(random, level.operations);
    const fact = drawFact(random, level);
    const question = QUESTIONS[operation](fact, level, pick(random, COUNTABLES));

    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      options: buildOptions(
        random,
        numberOption(question.answer),
        shuffle(random, nearbyNumbers(question.answer, 3)).map(numberOption),
        level.options,
      ),
      correctOptionId: String(question.answer),
    };
  },
};
