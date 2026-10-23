import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, OrderExercise } from '@/features/exercises/domain/types';
import { buildSentence, sentenceText, type SentenceOptions, type WordClass } from '@/features/grammar/domain/sentence';
import { scramble, type RandomSource } from '@/shared/lib/random';
import { capitalize } from '@/shared/lib/text';

import { FULL_STOP } from '../sentenceOrder/sentenceOrderGame';

interface DictationLevel extends SentenceOptions {
  /**
   * Words also offered with the wrong agreement. They sound the same ("regarde" / "regardent",
   * "noir" / "noirs"): only grammar tells them apart, which is what a dictation trains.
   */
  readonly traps: readonly WordClass[];
}

/** Heard sentences: no trap, then the verb, then the adjective, then plurals and other tenses (CE2). */
export const SENTENCE_DICTATION_LEVELS: Record<Difficulty, DictationLevel> = {
  1: { adjectives: false, pronounSubjects: false, plurals: false, tenses: ['present'], traps: [] },
  2: { adjectives: true, pronounSubjects: false, plurals: true, tenses: ['present'], traps: ['verbe'] },
  3: { adjectives: true, pronounSubjects: false, plurals: true, tenses: ['present'], traps: ['adjectif'] },
  4: { adjectives: true, pronounSubjects: true, plurals: true, tenses: ['present'], traps: ['verbe', 'adjectif'] },
  5: {
    adjectives: true,
    pronounSubjects: true,
    plurals: true,
    tenses: ['present', 'future', 'imperfect'],
    traps: ['verbe', 'adjectif'],
  },
};

export const sentenceDictationGenerator: ExerciseGenerator<OrderExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): OrderExercise {
    const level = SENTENCE_DICTATION_LEVELS[difficulty];
    const tokens = buildSentence(random, level);
    const sentence = sentenceText(tokens);
    const solution = [...tokens.map((token, index) => (index === 0 ? capitalize(token.text) : token.text)), FULL_STOP];
    const traps = tokens.flatMap((token) =>
      level.traps.includes(token.wordClass) && token.trap !== undefined && token.trap !== token.text
        ? [token.trap]
        : [],
    );
    const instruction = 'Écoute la phrase et écris-la avec les étiquettes.';

    return {
      kind: 'order',
      instruction,
      // The sentence is only heard: it is never written on screen.
      speech: `${instruction} ${sentence}`,
      prompt: [],
      solution,
      tiles: scramble(random, [...solution, ...traps]),
      subject: sentence,
    };
  },
};
