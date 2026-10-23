import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { partitionByLevel } from '@/features/exercises/domain/levelPools';
import type { Difficulty, SpellingExercise } from '@/features/exercises/domain/types';
import { WORDS, type Word } from '@/features/words/domain/wordBank';
import { pick, sample, shuffle, type RandomSource } from '@/shared/lib/random';

const LENGTH_RANGES: Record<Difficulty, { min: number; max: number }> = {
  1: { min: 3, max: 4 },
  2: { min: 5, max: 5 },
  3: { min: 6, max: 6 },
  4: { min: 7, max: 8 },
  5: { min: 9, max: Infinity },
};

const DISTRACTOR_COUNT: Record<Difficulty, number> = { 1: 0, 2: 0, 3: 1, 4: 2, 5: 3 };
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const MAX_SHUFFLES = 10;

export function fitsSpellingLevel(word: Word, difficulty: Difficulty): boolean {
  const { min, max } = LENGTH_RANGES[difficulty];
  return word.text.length >= min && word.text.length <= max;
}

/** Each word belongs to a single level, so it is never asked again at another level. */
export function spellingPools(words: readonly Word[] = WORDS): Record<Difficulty, Word[]> {
  return partitionByLevel(words, fitsSpellingLevel);
}

/** Shuffles letters, avoiding (when possible) handing over the solution already in order. */
export function scrambleLetters(random: RandomSource, word: string): string[] {
  const letters = word.split('');
  let tiles = shuffle(random, letters);
  for (let attempt = 0; attempt < MAX_SHUFFLES && tiles.join('') === word; attempt++) {
    tiles = shuffle(random, letters);
  }
  return tiles;
}

export function createSpellingGenerator(words: readonly Word[] = WORDS): ExerciseGenerator<SpellingExercise> {
  const pools = spellingPools(words);
  return {
    generate(difficulty: Difficulty, random: RandomSource): SpellingExercise {
      const word = pick(random, pools[difficulty]);
      const upper = word.text.toUpperCase();
      const unused = ALPHABET.filter((letter) => !upper.includes(letter));
      const extra = sample(random, unused, DISTRACTOR_COUNT[difficulty]);

      return {
        kind: 'spelling',
        instruction: `Écris le mot « ${word.text} » avec les lettres.`,
        word: upper,
        subject: word.text,
        picture: word.picture,
        tiles: shuffle(random, [...scrambleLetters(random, upper), ...extra]),
      };
    },
  };
}

export const spellingGenerator = createSpellingGenerator();
