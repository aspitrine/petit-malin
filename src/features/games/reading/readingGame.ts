import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import { partitionByLevel } from '@/features/exercises/domain/levelPools';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { WORDS, type Word } from '@/features/words/domain/wordBank';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { picture, text } from '@/shared/visual/visual';

const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 4, 4: 4, 5: 5 };
/** From this level, words sharing the first sound come first: the child must read past the first letter. */
const SAME_SOUND_FROM: Difficulty = 4;

/** Longer words to read as levels go up; ranges overlap so every level gets its share. */
const LENGTH_RANGES: Record<Difficulty, { min: number; max: number }> = {
  1: { min: 3, max: 5 },
  2: { min: 4, max: 6 },
  3: { min: 5, max: 7 },
  4: { min: 6, max: 9 },
  5: { min: 7, max: Infinity },
};

export function fitsReadingLevel(word: Word, difficulty: Difficulty): boolean {
  const { min, max } = LENGTH_RANGES[difficulty];
  return word.text.length >= min && word.text.length <= max;
}

/** Each word belongs to a single level, so it is never asked again at another level. */
export function readingPools(words: readonly Word[] = WORDS): Record<Difficulty, Word[]> {
  return partitionByLevel(words, fitsReadingLevel);
}

const writtenOption = (word: Word): ChoiceOption => ({
  id: word.text,
  display: text(word.text),
  accessibilityLabel: word.text,
});

export function createReadingGenerator(words: readonly Word[] = WORDS): ExerciseGenerator<ChoiceExercise> {
  const pools = readingPools(words);
  return {
    generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
      const target = pick(random, pools[difficulty]);
      const others = shuffle(
        random,
        words.filter((word) => word !== target),
      );
      const ordered =
        difficulty >= SAME_SOUND_FROM
          ? [
              ...others.filter((w) => w.initialSound === target.initialSound),
              ...others.filter((w) => w.initialSound !== target.initialSound),
            ]
          : others;

      return {
        kind: 'choice',
        instruction: 'Quel mot est écrit sous cette image ?',
        prompt: [picture(target.picture)],
        options: buildOptions(random, writtenOption(target), ordered.map(writtenOption), OPTION_COUNT[difficulty]),
        correctOptionId: target.text,
        subject: target.text,
      };
    },
  };
}

export const readingGenerator = createReadingGenerator();
