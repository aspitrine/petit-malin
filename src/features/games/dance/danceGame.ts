import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { DANCE_ACTIONS } from '@/features/exercises/domain/logic/dance';
import type { DanceExercise } from '@/features/exercises/domain/types';
import { sample } from '@/shared/lib/random';

export const danceGenerator: ExerciseGenerator<DanceExercise> = {
  generate(level, random) {
    const motif = sample(random, DANCE_ACTIONS, level < 3 ? 2 : level < 5 ? 3 : 4);
    const repetitions = level === 1 ? 1 : level < 4 ? 2 : 3;
    return {
      kind: 'dance',
      instruction:
        repetitions === 1
          ? 'Regarde le modèle, puis choisis les mêmes gestes dans le même ordre.'
          : 'Reproduis la danse avec un motif à répéter.',
      subject: `${motif.join('-')}:${repetitions}`,
      motif,
      repetitions,
    };
  },
};
