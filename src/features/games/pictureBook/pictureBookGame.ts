import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import { partitionByLevel } from '@/features/exercises/domain/levelPools';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, sample, type RandomSource } from '@/shared/lib/random';

import { NAMED, pictureOption, theNoun } from '../nurseryWords';

/** Pictures to choose from: two for a toddler, six later. */
export const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 6 };

/** The most familiar words come first in `NAMED`: they go to the first levels. */
export const WORD_POOLS = partitionByLevel(NAMED, (item, level) => {
  const rank = NAMED.indexOf(item) / NAMED.length;
  return rank >= (level - 1) / 5 - 0.1 && rank < level / 5 + 0.1;
});

/** Picture book: hear a word, show its picture. */
export const pictureBookGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const word = pick(random, WORD_POOLS[difficulty]);
    const others = sample(
      random,
      NAMED.filter((item) => item !== word),
      OPTION_COUNT[difficulty] - 1,
    );
    return {
      kind: 'choice',
      instruction: `Montre ${theNoun(word)}.`,
      subject: word.picture,
      prompt: [],
      options: buildOptions(random, pictureOption(word), others.map(pictureOption), OPTION_COUNT[difficulty]),
      correctOptionId: word.picture,
    };
  },
};
