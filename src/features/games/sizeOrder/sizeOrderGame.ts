import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, SortBin, SortExercise, SortItem } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { scaled, silhouette, text, type PictureId } from '@/shared/visual/visual';

import { namedOf } from '../nurseryWords';

const COUNT: Record<Difficulty, number> = { 1: 3, 2: 3, 3: 4, 4: 4, 5: 5 };
/** Sizes drift closer as the levels go up. */
const SCALES: Record<Difficulty, readonly number[]> = {
  1: [0.4, 0.7, 1],
  2: [0.5, 0.75, 1],
  3: [0.4, 0.6, 0.8, 1],
  4: [0.55, 0.7, 0.85, 1],
  5: [0.5, 0.62, 0.74, 0.87, 1],
};
const SIZE_NAMES = ['tout petit', 'petit', 'moyen', 'grand', 'très grand'];

const SUBJECTS: readonly PictureId[] = ['bear', 'balloon', 'fir-tree', 'house', 'elephant', 'fish', 'flower', 'rocket'];

/** From the smallest to the biggest: put the same picture, in several sizes, in order. */
export const sizeOrderGenerator: ExerciseGenerator<SortExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): SortExercise {
    const subject = pick(random, SUBJECTS);
    const scales = SCALES[difficulty];
    const name = namedOf(subject).noun;
    const items: SortItem[] = scales.map((scale, index) => ({
      id: `size-${index}`,
      display: scaled(subject, scale),
      label: `${name} ${at(SIZE_NAMES, Math.round((index * (SIZE_NAMES.length - 1)) / (COUNT[difficulty] - 1)))}`,
      group: `size-${index}`,
    }));
    const bins: SortBin[] = scales.map((scale, index) => ({
      id: `slot-${index}`,
      // Shadows of the right size guide the youngest; later, only the place number.
      display: difficulty <= 2 ? silhouette(subject, scale) : text(index + 1),
      label: `Case ${index + 1}`,
      expects: [`size-${index}`],
    }));
    return {
      kind: 'sort',
      instruction: 'Range du plus petit au plus grand.',
      subject,
      prompt: [],
      items: shuffle(random, items),
      bins,
      layout: 'slots',
    };
  },
};
