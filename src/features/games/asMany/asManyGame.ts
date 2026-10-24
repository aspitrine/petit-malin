import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numbered } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { randomInt, sample, shuffle, type RandomSource } from '@/shared/lib/random';
import { picture, type PictureId } from '@/shared/visual/visual';

const MAX: Record<Difficulty, number> = { 1: 3, 2: 4, 3: 5, 4: 6, 5: 8 };
const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 3, 4: 3, 5: 4 };

const THINGS: readonly PictureId[] = [
  'apple',
  'balloon',
  'fish',
  'flower',
  'car',
  'ladybug',
  'strawberry',
  'butterfly',
];

/** As many as: match two collections of different objects by their number (one-to-one correspondence). */
export const asManyGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const [model, other] = sample(random, THINGS, 2);
    if (model === undefined || other === undefined) throw new Error('Not enough pictures');
    const count = randomInt(random, 1, MAX[difficulty]);
    const neighbours = shuffle(
      random,
      Array.from({ length: MAX[difficulty] + 1 }, (_, index) => index + 1).filter(
        // Close quantities are the hard traps; the youngest compare 2 with 4 rather than 3 with 4.
        (value) => value !== count && (difficulty >= 3 || Math.abs(value - count) >= 2),
      ),
    );
    const option = (value: number): ChoiceOption => ({
      id: String(value),
      display: picture(other, value),
      accessibilityLabel: '',
    });
    return {
      kind: 'choice',
      instruction: 'Trouve la boîte où il y en a autant (pas plus, pas moins).',
      subject: `${count}-${model}`,
      prompt: [picture(model, count)],
      options: numbered(buildOptions(random, option(count), neighbours.map(option), OPTION_COUNT[difficulty]), 'Boîte'),
      correctOptionId: String(count),
    };
  },
};
