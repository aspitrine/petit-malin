import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, SortBin, SortExercise, SortItem } from '@/features/exercises/domain/types';
import { sample, shuffle, type RandomSource } from '@/shared/lib/random';
import { hole, shape, SHAPE_KINDS, TINTS, type ShapeKind } from '@/shared/visual/visual';

const SHAPE_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 6 };

export const SHAPE_NAMES: Record<ShapeKind, string> = {
  circle: 'le rond',
  square: 'le carré',
  triangle: 'le triangle',
  star: "l'étoile",
  heart: 'le cœur',
  diamond: 'le losange',
};

/** Shape puzzle: put each piece into the hole of its shape. */
export const shapePuzzleGenerator: ExerciseGenerator<SortExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): SortExercise {
    const kinds = sample(random, SHAPE_KINDS, SHAPE_COUNT[difficulty]);
    const tints = sample(random, TINTS, kinds.length);
    const items: SortItem[] = kinds.map((kind, index) => ({
      id: kind,
      display: shape(kind, tints[index] ?? 'red'),
      label: SHAPE_NAMES[kind],
      group: kind,
    }));
    const bins: SortBin[] = shuffle(random, kinds).map((kind) => ({
      id: `hole-${kind}`,
      display: hole(kind),
      label: `Le trou pour ${SHAPE_NAMES[kind]}`,
      expects: [kind],
    }));
    return {
      kind: 'sort',
      instruction: 'Mets chaque pièce dans son trou.',
      subject: [...kinds].sort().join('-'),
      prompt: [],
      items: shuffle(random, items),
      bins,
      layout: 'boxes',
    };
  },
};
