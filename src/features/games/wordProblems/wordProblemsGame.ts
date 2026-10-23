import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';

import { nearbyNumbers } from '../counting/countingGame';

interface Child {
  readonly name: string;
  /** "il" or "elle", for "Combien en a-t-elle ?". */
  readonly pronoun: string;
}

const CHILDREN: readonly Child[] = [
  { name: 'Léa', pronoun: 'elle' },
  { name: 'Tom', pronoun: 'il' },
  { name: 'Inès', pronoun: 'elle' },
  { name: 'Hugo', pronoun: 'il' },
  { name: 'Jade', pronoun: 'elle' },
  { name: 'Noé', pronoun: 'il' },
];

/** Things children collect, always plural ("des billes"). */
const ITEMS = ['billes', 'cartes', 'images', 'perles', 'bonbons', 'autocollants'];

export interface Problem {
  readonly text: string;
  readonly answer: number;
  /** The wrong operation, or the intermediate result of a two-step problem. */
  readonly traps: readonly number[];
}

type Template = (random: RandomSource, max: number) => Problem;

const characters = (random: RandomSource) => {
  const child = pick(random, CHILDREN);
  const friend = pick(
    random,
    CHILDREN.filter((other) => other !== child),
  );
  return { child, friend, item: pick(random, ITEMS) };
};

const gain: Template = (random, max) => {
  const { child, friend, item } = characters(random);
  const total = randomInt(random, 3, max);
  const given = randomInt(random, 1, total - 1);
  const start = total - given;
  return {
    text: `${child.name} a ${start} ${item}. ${friend.name} lui en donne ${given}. Combien de ${item} a-t-${child.pronoun} maintenant ?`,
    answer: total,
    traps: [Math.abs(start - given), start, given],
  };
};

const loss: Template = (random, max) => {
  const { child, item } = characters(random);
  const start = randomInt(random, 3, max);
  const lost = randomInt(random, 1, start - 1);
  return {
    text: `${child.name} a ${start} ${item}. ${child.pronoun === 'il' ? 'Il' : 'Elle'} en perd ${lost}. Combien de ${item} lui reste-t-il ?`,
    answer: start - lost,
    traps: [start + lost, lost],
  };
};

/** "Tom a 8 billes de plus que Léa": a comparison, where the keyword "plus" leads to adding. */
const comparison: Template = (random, max) => {
  const { child, friend, item } = characters(random);
  const more = randomInt(random, 2, max / 4);
  const small = randomInt(random, 2, max - more);
  return pick(random, [
    {
      text: `${child.name} a ${small} ${item}. ${friend.name} en a ${more} de plus. Combien de ${item} a ${friend.name} ?`,
      answer: small + more,
      traps: [small - more, more],
    },
    {
      text: `${child.name} a ${small + more} ${item}. C'est ${more} de plus que ${friend.name}. Combien de ${item} a ${friend.name} ?`,
      answer: small,
      traps: [small + 2 * more, more],
    },
  ]);
};

const groups: Template = (random) => {
  const boxes = randomInt(random, 2, 6);
  const each = randomInt(random, 2, 10);
  return pick(random, [
    {
      text: `Il y a ${boxes} boîtes de ${each} œufs. Combien y a-t-il d'œufs en tout ?`,
      answer: boxes * each,
      traps: [boxes + each, boxes * each + each],
    },
    {
      text: `On partage ${boxes * each} bonbons entre ${boxes} enfants. Combien de bonbons chaque enfant reçoit-il ?`,
      answer: each,
      traps: [boxes * each - boxes, boxes],
    },
  ]);
};

/** Two steps: the intermediate result is the trap. */
const twoSteps: Template = (random) => {
  const { child } = characters(random);
  const first = randomInt(random, 2, 9);
  const second = randomInt(random, 2, 9);
  const money = first + second + randomInt(random, 1, 10);
  return {
    text: `${child.name} a ${money} €. ${child.pronoun === 'il' ? 'Il' : 'Elle'} achète un livre à ${first} € et un ballon à ${second} €. Combien lui reste-t-il ?`,
    answer: money - first - second,
    traps: [money - first, money - second, first + second, money + first + second],
  };
};

/** Adding within 20, taking away, then within 100, comparisons, × and ÷, then two steps (CE1 → CE2). */
export const WORD_PROBLEM_LEVELS: Record<
  Difficulty,
  { readonly templates: readonly Template[]; readonly max: number }
> = {
  1: { templates: [gain], max: 20 },
  2: { templates: [gain, loss], max: 20 },
  3: { templates: [gain, loss, comparison], max: 100 },
  4: { templates: [groups], max: 100 },
  5: { templates: [twoSteps, comparison], max: 100 },
};

export const wordProblemsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = WORD_PROBLEM_LEVELS[difficulty];
    const problem = pick(random, level.templates)(random, level.max);
    const distractors = [...problem.traps, ...nearbyNumbers(problem.answer, 3)].filter(
      (trap) => trap > 0 && trap !== problem.answer,
    );
    return {
      kind: 'choice',
      instruction: problem.text,
      prompt: [],
      options: buildOptions(random, numberOption(problem.answer), distractors.map(numberOption), 4),
      correctOptionId: String(problem.answer),
      subject: problem.text,
    };
  },
};
