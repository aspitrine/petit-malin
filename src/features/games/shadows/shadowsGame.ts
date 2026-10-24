import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, sample, type RandomSource } from '@/shared/lib/random';
import { silhouette, type PictureId } from '@/shared/visual/visual';

import { namedOf, pictureOption } from '../nurseryWords';

/** Pictures whose outline is easy to recognise, grouped by look-alike families. */
export const FAMILIES: readonly (readonly PictureId[])[] = [
  ['cat', 'dog', 'rabbit', 'mouse', 'bear', 'pig'],
  ['elephant', 'horse', 'cow', 'sheep', 'kangaroo', 'dinosaur'],
  ['car', 'bus', 'tractor', 'train', 'bike', 'helicopter'],
  ['apple', 'banana', 'pear', 'strawberry', 'pineapple', 'carrot'],
  ['house', 'fir-tree', 'umbrella', 'key', 'balloon', 'rocket'],
];

const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 3, 4: 4, 5: 5 };

/** Shadows: which picture casts this shadow? Far families first, then look-alikes of the same family. */
export const shadowsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const family = pick(random, FAMILIES);
    const subject = pick(random, family);
    const lookAlikes = difficulty >= 3;
    const pool = lookAlikes ? family : FAMILIES.filter((other) => other !== family).flat();
    const others = sample(
      random,
      pool.filter((id) => id !== subject),
      OPTION_COUNT[difficulty] - 1,
    );
    return {
      kind: 'choice',
      instruction: 'À qui est cette ombre ?',
      subject,
      prompt: [silhouette(subject)],
      options: buildOptions(
        random,
        pictureOption(namedOf(subject)),
        others.map((id) => pictureOption(namedOf(id))),
        OPTION_COUNT[difficulty],
      ),
      correctOptionId: subject,
    };
  },
};
