import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, SpellingExercise } from '@/features/exercises/domain/types';
import { WORDS, type Word } from '@/features/words/domain/wordBank';
import type { RandomSource } from '@/shared/lib/random';

import { createSpellingGenerator } from '../spelling/spellingGame';

/**
 * Dictation decorates the spelling game: same tiles, but the picture is hidden
 * and the word is only heard, never shown.
 */
export function createDictationGenerator(words: readonly Word[] = WORDS): ExerciseGenerator<SpellingExercise> {
  const spelling = createSpellingGenerator(words);
  return {
    generate(difficulty: Difficulty, random: RandomSource): SpellingExercise {
      const { picture: _picture, ...exercise } = spelling.generate(difficulty, random);
      const word = exercise.word.toLowerCase();
      return {
        ...exercise,
        instruction: 'Écoute bien et écris le mot que tu entends.',
        speech: `Écris le mot : ${word}. Je répète : ${word}.`,
      };
    },
  };
}

export const dictationGenerator = createDictationGenerator();
