import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, shuffle, type RandomSource } from '@/shared/lib/random';
import { picture, type PictureId } from '@/shared/visual/visual';

export const COUNTABLES: readonly { readonly picture: PictureId; readonly name: string }[] = [
  { picture: 'apple', name: 'pommes' },
  { picture: 'fish', name: 'poissons' },
  { picture: 'balloon', name: 'ballons' },
  { picture: 'flower', name: 'fleurs' },
  { picture: 'strawberry', name: 'fraises' },
];

export const COUNT_RANGES: Record<Difficulty, { min: number; max: number }> = {
  1: { min: 1, max: 5 },
  2: { min: 3, max: 8 },
  3: { min: 5, max: 10 },
  4: { min: 8, max: 15 },
  5: { min: 12, max: 20 },
};

const OPTION_COUNT: Record<Difficulty, number> = { 1: 3, 2: 3, 3: 4, 4: 4, 5: 4 };

/** Numbers close to the answer make the best distractors; they stay strictly positive. */
export function nearbyNumbers(value: number, spread: number): number[] {
  const result: number[] = [];
  for (let delta = 1; delta <= spread; delta++) {
    result.push(value + delta);
    if (value - delta >= 1) result.push(value - delta);
  }
  return result;
}

export const countingGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const { min, max } = COUNT_RANGES[difficulty];
    const count = randomInt(random, min, max);
    const thing = pick(random, COUNTABLES);
    const distractors = shuffle(random, nearbyNumbers(count, 3)).map(numberOption);

    return {
      kind: 'choice',
      instruction: `Combien y a-t-il de ${thing.name} ?`,
      prompt: [picture(thing.picture, count)],
      options: buildOptions(random, numberOption(count), distractors, OPTION_COUNT[difficulty]),
      correctOptionId: String(count),
    };
  },
};
