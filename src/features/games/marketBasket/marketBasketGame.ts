import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, SortBin, SortExercise, SortItem } from '@/features/exercises/domain/types';
import { pick, randomInt, sample, shuffle, type RandomSource } from '@/shared/lib/random';
import { picture, text, type PictureId, type Visual } from '@/shared/visual/visual';

import { namedOf } from '../nurseryWords';

export const FRUITS: readonly PictureId[] = ['apple', 'banana', 'strawberry', 'carrot', 'pear', 'orange'];

/** Most fruits wanted, and how many more lie on the stall. */
const MAX_WANTED: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 3 };
const EXTRA: Record<Difficulty, number> = { 1: 1, 2: 2, 3: 2, 4: 2, 5: 1 };

const nounOf = (fruit: PictureId): string => namedOf(fruit).noun;
const plural = (fruit: PictureId, count: number): string => `${count} ${nounOf(fruit)}${count > 1 ? 's' : ''}`;

/** The shopping list: drawn for the youngest, written with a number later. */
function listOf(fruit: PictureId, count: number, difficulty: Difficulty): Visual[] {
  return difficulty <= 3 ? [picture(fruit, count)] : [text(count), picture(fruit)];
}

/** Market basket: put exactly the fruits of the shopping list into the basket. */
export const marketBasketGenerator: ExerciseGenerator<SortExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): SortExercise {
    const kinds = difficulty === 5 ? 2 : 1;
    const fruits = sample(random, FRUITS, kinds + (difficulty >= 4 ? 1 : 0));
    const wanted = fruits
      .slice(0, kinds)
      .map((fruit) => ({ fruit, count: randomInt(random, 1, MAX_WANTED[difficulty]) }));
    const stall = fruits.flatMap((fruit) => {
      const count = wanted.find((line) => line.fruit === fruit)?.count ?? 0;
      return Array.from({ length: count + EXTRA[difficulty] }, () => fruit);
    });
    const items: SortItem[] = shuffle(random, stall).map((fruit, index) => ({
      id: `${fruit}-${index}`,
      display: picture(fruit),
      label: nounOf(fruit),
      group: fruit,
    }));
    const basket: SortBin = {
      id: 'basket',
      display: picture('basket'),
      label: 'le panier',
      expects: wanted.flatMap(({ fruit, count }) => Array.from({ length: count }, () => fruit)),
    };
    const list = wanted.map(({ fruit, count }) => plural(fruit, count)).join(' et ');
    const first = pick(random, wanted);
    return {
      kind: 'sort',
      instruction: `Mets ${list} dans le panier.`,
      subject: `${first.fruit}-${first.count}`,
      prompt: wanted.flatMap(({ fruit, count }) => listOf(fruit, count, difficulty)),
      items,
      bins: [basket],
      layout: 'boxes',
    };
  },
};
