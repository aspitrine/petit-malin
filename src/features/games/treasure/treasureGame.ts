import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, TreasureExercise } from '@/features/exercises/domain/types';
import { randomInt } from '@/shared/lib/random';

const COUNTS: Record<Difficulty, number> = { 1: 5, 2: 7, 3: 9, 4: 12, 5: 15 };

export const treasureGenerator: ExerciseGenerator<TreasureExercise> = {
  generate(level, random) {
    const first = level < 3 ? randomInt(random, 1, 8) : randomInt(random, 1, 40);
    const count = COUNTS[level];
    const target = randomInt(random, first, first + count - 1);
    return {
      kind: 'treasure',
      instruction: 'Trouve la maison du trésor ! Après chaque essai, l’indice t’aide à éliminer des maisons.',
      subject: `${first}:${count}:${target}`,
      first,
      count,
      target,
      maxGuesses: level === 1 ? 5 : 4,
    };
  },
};
