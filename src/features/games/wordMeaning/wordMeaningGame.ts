import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, type RandomSource } from '@/shared/lib/random';
import { text } from '@/shared/visual/visual';

import { WORD_RELATIONS, type Relation } from './wordRelations';

const OPTION_COUNT: Record<Difficulty, number> = { 1: 3, 2: 3, 3: 4, 4: 4, 5: 4 };

const QUESTIONS: Record<Relation, (word: string) => string> = {
  opposite: (word) => `Quel est le contraire de « ${word} » ?`,
  synonym: (word) => `Quel mot veut presque dire la même chose que « ${word} » ?`,
  family: (word) => `Quel mot est de la même famille que « ${word} » ?`,
};

export const wordMeaningGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const item = pick(random, WORD_RELATIONS[difficulty]);
    return {
      kind: 'choice',
      instruction: QUESTIONS[item.relation](item.word),
      prompt: [text(item.word)],
      options: buildOptions(random, textOption(item.answer), item.traps.map(textOption), OPTION_COUNT[difficulty]),
      correctOptionId: item.answer,
      subject: item.word,
    };
  },
};
