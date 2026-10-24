import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import { picture, type PictureId } from '@/shared/visual/visual';

/** Up to 3 (then 6) objects are seen without counting: subitizing. */
export const MAX_COUNT: Record<Difficulty, number> = { 1: 3, 2: 4, 3: 5, 4: 6, 5: 6 };
/** How long the objects stay on screen. */
export const FLASH_MS: Record<Difficulty, number> = { 1: 2500, 2: 2000, 3: 1600, 4: 1300, 5: 1000 };
const OPTION_COUNT: Record<Difficulty, number> = { 1: 3, 2: 3, 3: 4, 4: 4, 5: 4 };

const THINGS: readonly PictureId[] = ['ladybug', 'apple', 'balloon', 'fish', 'strawberry', 'flower', 'car', 'cherries'];

/** "Combien ? D'un coup d'œil": a few objects flash on screen, the child says how many. */
export const glanceGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const max = MAX_COUNT[difficulty];
    const count = randomInt(random, 1, max);
    const thing = pick(random, THINGS);
    const neighbours = [count - 1, count + 1, count + 2, count - 2, count + 3].filter(
      (value) => value >= 1 && value <= max + 1,
    );
    return {
      kind: 'choice',
      instruction: 'Regarde bien… Combien y en a-t-il ?',
      subject: `${count}-${thing}`,
      prompt: [picture(thing, count)],
      flashMs: FLASH_MS[difficulty],
      options: buildOptions(random, numberOption(count), neighbours.map(numberOption), OPTION_COUNT[difficulty]),
      correctOptionId: String(count),
    };
  },
};
