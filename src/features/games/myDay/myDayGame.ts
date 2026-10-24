import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import { randomInt, shuffle, type RandomSource } from '@/shared/lib/random';
import { picture, text, type PictureId } from '@/shared/visual/visual';

/** A child's day, in order. */
export const DAY: readonly { readonly picture: PictureId; readonly moment: string }[] = [
  { picture: 'sun', moment: 'on se réveille' },
  { picture: 'bowl', moment: 'on prend le petit-déjeuner' },
  { picture: 'backpack', moment: "on part à l'école" },
  { picture: 'slide', moment: 'on joue au parc' },
  { picture: 'moon', moment: 'la nuit tombe' },
  { picture: 'pyjamas', moment: 'on met son pyjama' },
  { picture: 'bed', moment: 'on se couche' },
];

/** Moments shown before the question mark, and choices. */
const SHOWN: Record<Difficulty, number> = { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3 };
const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 3, 4: 4, 5: 4 };

const momentOption = (index: number): ChoiceOption => {
  const step = at(DAY, index);
  return { id: step.picture, display: picture(step.picture), accessibilityLabel: step.moment };
};

/** My day: what comes next? Morning before evening, pyjamas before bed. */
export const myDayGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const shown = SHOWN[difficulty];
    const first = randomInt(random, 0, DAY.length - shown - 1);
    const next = first + shown;
    // Moments right before the answer are fair traps only once the child knows the day well.
    const traps = DAY.map((_, index) => index).filter(
      (index) => (index < first || index > next) && (difficulty >= 4 || Math.abs(index - next) > 1),
    );
    const said = DAY.slice(first, next)
      .map((step) => step.moment)
      .join(', puis ');
    return {
      kind: 'choice',
      instruction: "Qu'est-ce qui vient ensuite dans la journée ?",
      speech: `D'abord, ${said}. Et ensuite ?`,
      subject: at(DAY, next).picture,
      prompt: [...DAY.slice(first, next).map((step) => picture(step.picture)), text('?')],
      options: buildOptions(
        random,
        momentOption(next),
        shuffle(random, traps).map(momentOption),
        OPTION_COUNT[difficulty],
      ),
      correctOptionId: at(DAY, next).picture,
    };
  },
};
