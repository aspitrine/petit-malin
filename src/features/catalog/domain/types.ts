import type { Difficulty, Exercise } from '@/features/exercises/domain/types';
import type { RandomSource } from '@/shared/lib/random';
import type { Visual } from '@/shared/visual/visual';

import type { Grade } from './grades';

export type CategoryId =
  | 'logic'
  | 'code'
  | 'numbers'
  | 'measures'
  | 'geometry'
  | 'sounds'
  | 'reading'
  | 'writing'
  | 'grammar'
  | 'conjugation'
  | 'vocabulary'
  | 'world';

export interface Category {
  readonly id: CategoryId;
  readonly title: string;
}

/** Strategy producing a fresh exercise. Each game provides its own (Open/Closed: add games without touching the engine). */
export interface ExerciseGenerator<E extends Exercise = Exercise> {
  generate(difficulty: Difficulty, random: RandomSource): E;
}

export type TargetAge = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface FixedGameLevel {
  /** Stable identity for saved progress, independent of the displayed level number. */
  readonly id: string;
  readonly difficulty: Difficulty;
  readonly exercise: Exercise;
}

export interface GameDefinition {
  /** Entry age for the first level, not a limit on the harder levels. */
  readonly minAge: TargetAge;
  readonly id: string;
  readonly title: string;
  readonly description: string;
  /** Thumbnail shown on the game card. */
  readonly cover: Visual;
  readonly category: CategoryId;
  /** School years the game is for; derived from `minAge` when absent (see `gradesOf`). */
  readonly grades?: readonly Grade[];
  readonly generator: ExerciseGenerator;
  /** One persistent puzzle per level, played in this order instead of random sessions. */
  readonly fixedLevels?: readonly FixedGameLevel[];
}
