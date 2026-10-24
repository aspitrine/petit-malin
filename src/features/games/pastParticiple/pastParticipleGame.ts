import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { byLevel, type ChoiceExercise, type Difficulty } from '@/features/exercises/domain/types';
import { spokenSentence, wordChoiceExercise } from '@/features/exercises/domain/wordChoice';
import { pick, type RandomSource } from '@/shared/lib/random';
import { text } from '@/shared/visual/visual';

import { PARTICIPLE_SENTENCES, type ParticipleSentence } from './participleSentences';

/** The four spellings of a participle: "allé", "allée", "allés", "allées" ("pris" has three). */
export function agreements(participle: string): string[] {
  const plural = participle.endsWith('s') ? participle : `${participle}s`;
  return [...new Set([participle, `${participle}e`, plural, `${participle}es`])];
}

export function participlePools(
  sentences: readonly ParticipleSentence[] = PARTICIPLE_SENTENCES,
): Record<Difficulty, ParticipleSentence[]> {
  return byLevel((level) => sentences.filter((sentence) => sentence.level === level));
}

export function createPastParticipleGenerator(
  sentences: readonly ParticipleSentence[] = PARTICIPLE_SENTENCES,
): ExerciseGenerator<ChoiceExercise> {
  const pools = participlePools(sentences);
  return {
    generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
      const item = pick(random, pools[difficulty]);
      const instruction = `Écris le participe passé du verbe ${item.infinitive}.`;
      return wordChoiceExercise(
        random,
        { caption: item.sentence, answer: item.answer, choices: agreements(item.participle) },
        instruction,
        // Some agreements can be heard ("prise"): the sentence is read with a pause.
        `${instruction} ${spokenSentence(item.sentence)}`,
        [text(item.infinitive)],
      );
    },
  };
}

export const pastParticipleGenerator = createPastParticipleGenerator();
