import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { shape, type ShapeKind } from '@/shared/visual/visual';

export interface ShapeName {
  readonly shape: ShapeKind;
  readonly name: string;
  /** Name with its article, as said to the child. */
  readonly spoken: string;
}

export const SHAPES: readonly ShapeName[] = [
  { shape: 'circle', name: 'rond', spoken: 'le rond' },
  { shape: 'square', name: 'carré', spoken: 'le carré' },
  { shape: 'triangle', name: 'triangle', spoken: 'le triangle' },
  { shape: 'star', name: 'étoile', spoken: "l'étoile" },
  { shape: 'heart', name: 'cœur', spoken: 'le cœur' },
  { shape: 'diamond', name: 'losange', spoken: 'le losange' },
];

/** Level 1 sticks to the three basic shapes. */
const POOL_SIZE: Record<Difficulty, number> = { 1: 3, 2: 4, 3: SHAPES.length, 4: SHAPES.length, 5: SHAPES.length };
const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 6 };

// Same colour for every shape, like the blue Montessori geometric cabinet: only the form differs.
const shapeOption = (item: ShapeName): ChoiceOption => ({
  id: item.shape,
  display: shape(item.shape, 'blue'),
  accessibilityLabel: item.name,
});

export const shapesGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const pool = SHAPES.slice(0, POOL_SIZE[difficulty]);
    const target = pick(random, pool);
    const others = shuffle(
      random,
      pool.filter((item) => item !== target),
    ).map(shapeOption);

    return {
      kind: 'choice',
      instruction: `Touche ${target.spoken} !`,
      prompt: [],
      options: buildOptions(random, shapeOption(target), others, OPTION_COUNT[difficulty]),
      correctOptionId: target.shape,
    };
  },
};
