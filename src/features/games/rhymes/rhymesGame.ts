import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, sample, shuffle, type RandomSource } from '@/shared/lib/random';
import { picture, type PictureId } from '@/shared/visual/visual';

import { namedOf, pictureOption } from '../nurseryWords';

/** Pictures whose names end with the same sound. */
export const RHYMES: readonly { readonly sound: string; readonly pictures: readonly PictureId[] }[] = [
  { sound: 'on', pictures: ['sheep', 'balloon', 'pig', 'hedgehog', 'fish', 'plane'] },
  { sound: 'in', pictures: ['rabbit', 'fir-tree', 'grapes', 'train'] },
  { sound: 'o', pictures: ['bike', 'robot', 'apricot', 'snail'] },
  { sound: 'i', pictures: ['mouse', 'bed', 'umbrella'] },
  { sound: 'ou', pictures: ['owl', 'kangaroo', 'wolf'] },
  { sound: 'an', pictures: ['elephant', 'slide'] },
  { sound: 'eau', pictures: ['boat', 'cake'] },
];

const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 3, 4: 4, 5: 4 };

/** Rhymes: which picture ends with the same sound as the model? */
export const rhymesGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const group = pick(random, difficulty <= 2 ? RHYMES.slice(0, 3) : RHYMES);
    const [model, rhyme] = shuffle(random, group.pictures);
    const others = sample(
      random,
      RHYMES.filter((candidate) => candidate !== group).flatMap((candidate) => candidate.pictures),
      OPTION_COUNT[difficulty] - 1,
    );
    if (model === undefined || rhyme === undefined) throw new Error(`Rhyme group "${group.sound}" is too small`);
    const word = namedOf(model).noun;
    return {
      kind: 'choice',
      instruction: `Qu'est-ce qui rime avec « ${word} » ?`,
      subject: model,
      prompt: [picture(model)],
      options: buildOptions(
        random,
        pictureOption(namedOf(rhyme)),
        others.map((id) => pictureOption(namedOf(id))),
        OPTION_COUNT[difficulty],
      ),
      correctOptionId: rhyme,
    };
  },
};
