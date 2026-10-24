import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import { pick, sample, type RandomSource } from '@/shared/lib/random';
import { shape, text, TINTS, type ShapeKind, type Tint, type Visual } from '@/shared/visual/visual';

/** Patterns as indexes into the chosen beads: AB, AAB, ABC… */
export const PATTERNS: Record<Difficulty, readonly (readonly number[])[]> = {
  1: [[0, 1]],
  2: [
    [0, 0, 1],
    [0, 1, 1],
  ],
  3: [[0, 1, 2]],
  4: [
    [0, 0, 1, 1],
    [0, 1, 2, 2],
  ],
  5: [
    [0, 1, 1, 2],
    [0, 0, 1, 2],
  ],
};

const TINT_NAMES: Record<Tint, string> = {
  red: 'rouge',
  blue: 'bleue',
  green: 'verte',
  yellow: 'jaune',
  purple: 'violette',
  orange: 'orange',
  pink: 'rose',
};

interface Bead {
  readonly shape: ShapeKind;
  readonly tint: Tint;
}

const beadId = (bead: Bead): string => `${bead.shape}-${bead.tint}`;
const beadOption = (bead: Bead): ChoiceOption => ({
  id: beadId(bead),
  display: shape(bead.shape, bead.tint),
  accessibilityLabel: `perle ${TINT_NAMES[bead.tint]}${bead.shape === 'circle' ? '' : ` en ${bead.shape === 'square' ? 'carré' : 'cœur'}`}`,
});

/** Bead necklace: continue the pattern of colours (and shapes, at the last level). */
export const beadsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const pattern = pick(random, PATTERNS[difficulty]);
    const kinds = Math.max(...pattern) + 1;
    const shapes: readonly ShapeKind[] =
      difficulty === 5 ? ['circle', 'square', 'heart'] : ['circle', 'circle', 'circle'];
    const tints = sample(random, TINTS, kinds + 1);
    const beads: Bead[] = tints.map((tint, index) => ({ tint, shape: at(shapes, index % shapes.length) }));
    const shown = pattern.length * 2 + (difficulty >= 3 ? 1 : 0);
    const necklace = Array.from({ length: shown }, (_, index) => at(beads, at(pattern, index % pattern.length)));
    const next = at(beads, at(pattern, shown % pattern.length));
    const necklaceVisuals: Visual[] = [...necklace.map((bead) => shape(bead.shape, bead.tint)), text('?')];
    return {
      kind: 'choice',
      instruction: 'Quelle perle vient ensuite sur le collier ?',
      prompt: necklaceVisuals,
      options: buildOptions(
        random,
        beadOption(next),
        beads.filter((bead) => bead !== next).map(beadOption),
        Math.min(kinds + 1, difficulty === 1 ? 2 : 3),
      ),
      correctOptionId: beadId(next),
    };
  },
};
