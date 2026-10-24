import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { TrainExercise } from '@/features/exercises/domain/types';
import { randomInt, scramble } from '@/shared/lib/random';

export const trainSortGenerator: ExerciseGenerator<TrainExercise> = {
  generate(level, random) {
    const count = level < 3 ? 3 : level < 5 ? 4 : 5;
    const first = randomInt(random, 1, level * 8);
    const gap = randomInt(random, 1, level < 3 ? 2 : 5);
    const wagons = scramble(
      random,
      Array.from({ length: count }, (_, index) => first + index * gap),
    );
    return {
      kind: 'train',
      instruction: 'Fais glisser les wagons du plus petit au plus grand, puis touche Valider !',
      subject: wagons.join('-'),
      wagons,
    };
  },
};
