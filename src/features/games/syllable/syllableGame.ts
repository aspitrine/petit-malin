import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { numberOption } from '@/features/exercises/domain/choice';
import { partitionByLevel } from '@/features/exercises/domain/levelPools';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { endsWithMuteE, WORDS, type Word } from '@/features/words/domain/wordBank';
import { pick, type RandomSource } from '@/shared/lib/random';
import { picture } from '@/shared/visual/visual';

interface SyllableLevel {
  readonly min: number;
  readonly max: number;
  /** Answers offered, from 1 up to this number. */
  readonly highest: number;
}

const SYLLABLE_LEVELS: Record<Difficulty, SyllableLevel> = {
  1: { min: 1, max: 2, highest: 3 },
  2: { min: 2, max: 3, highest: 3 },
  3: { min: 1, max: 3, highest: 4 },
  4: { min: 3, max: 4, highest: 4 },
  5: { min: 1, max: Infinity, highest: 5 },
};

/** A word can be counted at a level when its syllable count fits there and it has no ambiguous mute e. */
export function fitsSyllableLevel(word: Word, difficulty: Difficulty): boolean {
  const { min, max } = SYLLABLE_LEVELS[difficulty];
  return !endsWithMuteE(word) && word.syllables.length >= min && word.syllables.length <= max;
}

/** Each word belongs to a single level, so it is never asked again at another level. */
export function syllablePools(words: readonly Word[] = WORDS): Record<Difficulty, Word[]> {
  return partitionByLevel(words, fitsSyllableLevel);
}

export function createSyllableGenerator(words: readonly Word[] = WORDS): ExerciseGenerator<ChoiceExercise> {
  const pools = syllablePools(words);
  return {
    generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
      const word = pick(random, pools[difficulty]);
      const answer = word.syllables.length;
      const highest = Math.max(SYLLABLE_LEVELS[difficulty].highest, answer);

      return {
        kind: 'choice',
        instruction: `Combien de syllabes dans « ${word.text} » ? Tape dans tes mains !`,
        prompt: [picture(word.picture)],
        caption: word.text,
        subject: word.text,
        // Options stay in natural order (1, 2, 3…): easier for young children.
        options: Array.from({ length: highest }, (_, index) => numberOption(index + 1)),
        correctOptionId: String(answer),
      };
    },
  };
}

export const syllableGenerator = createSyllableGenerator();
