import type { Difficulty, Exercise } from '@/features/exercises/domain/types';
import type { RandomSource } from '@/shared/lib/random';
import type { Visual } from '@/shared/visual/visual';

export type CategoryId =
  | 'logic'
  | 'numbers'
  | 'measures'
  | 'geometry'
  | 'sounds'
  | 'reading'
  | 'writing'
  | 'grammar'
  | 'conjugation'
  | 'vocabulary';

export interface Category {
  readonly id: CategoryId;
  readonly title: string;
}

/** Strategy producing a fresh exercise. Each game provides its own (Open/Closed: add games without touching the engine). */
export interface ExerciseGenerator<E extends Exercise = Exercise> {
  generate(difficulty: Difficulty, random: RandomSource): E;
}

export interface GameDefinition {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  /** Thumbnail shown on the game card. */
  readonly cover: Visual;
  readonly category: CategoryId;
  readonly generator: ExerciseGenerator;
}
