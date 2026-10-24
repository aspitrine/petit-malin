import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numbered } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { picture, type PictureId } from '@/shared/visual/visual';

import { READING_ITEMS, RIDDLES } from './readAndFindItems';

const pictureOption = (id: PictureId): ChoiceOption => ({ id, display: picture(id), accessibilityLabel: 'une image' });

const texts = createWordChoiceGenerator(READING_ITEMS, (item) => item.question);

/** A riddle to read, its picture to find; then a short text and a question (who, where, when, why). */
export const readAndFindGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    if (difficulty !== 1 && difficulty !== 2) return texts.generate(difficulty, random);
    const [riddle, answer, ...traps] = pick(random, RIDDLES[difficulty]);
    const options = buildOptions(random, pictureOption(answer), shuffle(random, traps).map(pictureOption), 4);
    return {
      kind: 'choice',
      instruction: 'Lis la devinette et trouve la bonne image.',
      prompt: [],
      caption: riddle,
      // Labels follow the place on screen: naming the pictures would read the answer.
      options: numbered(options, 'Image'),
      correctOptionId: answer,
      subject: riddle,
    };
  },
};
