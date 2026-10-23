import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, OrderExercise } from '@/features/exercises/domain/types';
import { buildSentence, sentenceText, type SentenceOptions } from '@/features/grammar/domain/sentence';
import { scramble, type RandomSource } from '@/shared/lib/random';
import { capitalize } from '@/shared/lib/text';

interface SentenceOrderLevel extends SentenceOptions {
  /** The full stop is a piece of its own: the child must end the sentence. */
  readonly fullStopTile: boolean;
  /** A wrongly agreed verb is added to the pieces and must be left aside. */
  readonly trap: boolean;
}

/** Short sentences first, then adjectives, the full stop, pronouns, other tenses and a trap (CE1 → CE2). */
export const SENTENCE_ORDER_LEVELS: Record<Difficulty, SentenceOrderLevel> = {
  1: {
    adjectives: false,
    pronounSubjects: false,
    plurals: false,
    tenses: ['present'],
    fullStopTile: false,
    trap: false,
  },
  2: {
    adjectives: true,
    pronounSubjects: false,
    plurals: false,
    tenses: ['present'],
    fullStopTile: false,
    trap: false,
  },
  3: { adjectives: true, pronounSubjects: false, plurals: true, tenses: ['present'], fullStopTile: true, trap: false },
  4: { adjectives: true, pronounSubjects: true, plurals: true, tenses: ['present'], fullStopTile: true, trap: false },
  5: {
    adjectives: true,
    pronounSubjects: true,
    plurals: true,
    tenses: ['present', 'future', 'imperfect'],
    fullStopTile: true,
    trap: true,
  },
};

export const FULL_STOP = '.';

export const sentenceOrderGenerator: ExerciseGenerator<OrderExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): OrderExercise {
    const level = SENTENCE_ORDER_LEVELS[difficulty];
    const tokens = buildSentence(random, level);
    const words = tokens.map((token, index) => (index === 0 ? capitalize(token.text) : token.text));
    const solution = level.fullStopTile
      ? [...words, FULL_STOP]
      : words.map((word, index) => (index === words.length - 1 ? `${word}${FULL_STOP}` : word));
    const traps = level.trap
      ? tokens.flatMap((token) => (token.wordClass === 'verbe' && token.trap !== undefined ? [token.trap] : []))
      : [];

    return {
      kind: 'order',
      instruction: "Remets les mots dans l'ordre pour écrire la phrase.",
      prompt: [],
      solution,
      tiles: scramble(random, [...solution, ...traps]),
      subject: sentenceText(tokens),
    };
  },
};
