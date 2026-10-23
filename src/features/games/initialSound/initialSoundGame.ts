import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import { partitionByLevel } from '@/features/exercises/domain/levelPools';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { WORDS, wordOption, type Word } from '@/features/words/domain/wordBank';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { capitalize } from '@/shared/lib/text';
import { text } from '@/shared/visual/visual';

const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 6 };

/** Each word belongs to a single level, so it is never asked again at another level. */
export function initialSoundPools(words: readonly Word[] = WORDS): Record<Difficulty, Word[]> {
  return partitionByLevel(words, () => true);
}

export function createInitialSoundGenerator(words: readonly Word[] = WORDS): ExerciseGenerator<ChoiceExercise> {
  const pools = initialSoundPools(words);
  return {
    generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
      const target = pick(random, pools[difficulty]);
      const distractors = shuffle(
        random,
        words.filter((word) => word.initialSound !== target.initialSound),
      ).map(wordOption);

      return {
        kind: 'choice',
        instruction: `Quelle image commence par le son « ${target.initialSound} » ?`,
        prompt: [text(capitalize(target.initialSound))],
        options: buildOptions(random, wordOption(target), distractors, OPTION_COUNT[difficulty]),
        correctOptionId: target.text,
        // The question only shows the sound: two words with the same sound would look like a repeat.
        subject: target.initialSound,
      };
    },
  };
}

export const initialSoundGenerator = createInitialSoundGenerator();
