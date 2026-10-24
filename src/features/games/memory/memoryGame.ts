import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, MemoryExercise } from '@/features/exercises/domain/types';
import { sample, shuffle, type RandomSource } from '@/shared/lib/random';
import { picture } from '@/shared/visual/visual';

import { NAMED } from '../nurseryWords';

export const PAIRS: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 6 };
const COLUMNS: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 4, 4: 4, 5: 4 };
/** Familiar pictures only: the game trains memory, not vocabulary. */
const POOL = NAMED.slice(0, 24);

/** Memory: turn the cards two by two to find the pairs. */
export const memoryGenerator: ExerciseGenerator<MemoryExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): MemoryExercise {
    const chosen = sample(random, POOL, PAIRS[difficulty]);
    const cards = chosen.flatMap((item) => {
      const card = { pair: item.picture, display: picture(item.picture), label: item.noun };
      return [card, card];
    });
    return {
      kind: 'memory',
      instruction: 'Retourne deux cartes et trouve les paires.',
      subject: chosen
        .map((item) => item.picture)
        .sort()
        .join('-'),
      cards: shuffle(random, cards),
      columns: COLUMNS[difficulty],
    };
  },
};
