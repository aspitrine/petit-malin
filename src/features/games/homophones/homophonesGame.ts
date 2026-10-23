import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import { partitionByLevel } from '@/features/exercises/domain/levelPools';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, type RandomSource } from '@/shared/lib/random';
import { BLANK } from '@/shared/lib/text';

import { HOMOPHONE_PAIRS, HOMOPHONE_SENTENCES, type HomophoneSentence, type PairId } from './homophoneSentences';

/** Pairs seen at each level; level 5 mixes the CE2 pairs. */
const LEVEL_PAIRS: Record<Difficulty, readonly PairId[]> = {
  1: ['a'],
  2: ['et'],
  3: ['son', 'on'],
  4: ['ces', 'ou'],
  5: ['son', 'on', 'ces', 'ou'],
};

/** Each sentence belongs to a single level, so it is never asked again at another level. */
export function homophonePools(
  sentences: readonly HomophoneSentence[] = HOMOPHONE_SENTENCES,
): Record<Difficulty, HomophoneSentence[]> {
  return partitionByLevel(sentences, (sentence, level) => LEVEL_PAIRS[level].includes(sentence.pair));
}

const quoted = (words: readonly string[]): string => words.map((word) => `« ${word} »`).join(' ou ');

export function createHomophonesGenerator(
  sentences: readonly HomophoneSentence[] = HOMOPHONE_SENTENCES,
): ExerciseGenerator<ChoiceExercise> {
  const pools = homophonePools(sentences);
  return {
    generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
      const item = pick(random, pools[difficulty]);
      const words = HOMOPHONE_PAIRS[item.pair];
      const instruction = `Complète avec ${quoted(words)}.`;
      return {
        kind: 'choice',
        instruction,
        // Homophones sound the same: reading the whole sentence aloud gives nothing away.
        speech: `${instruction} ${item.sentence.replace(BLANK, item.answer)}`,
        prompt: [],
        caption: item.sentence,
        options: buildOptions(
          random,
          textOption(item.answer),
          words.filter((word) => word !== item.answer).map(textOption),
          words.length,
        ),
        correctOptionId: item.answer,
        subject: item.sentence,
      };
    },
  };
}

export const homophonesGenerator = createHomophonesGenerator();
