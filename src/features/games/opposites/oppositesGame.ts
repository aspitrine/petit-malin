import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numbered } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, type RandomSource } from '@/shared/lib/random';
import { picture, scaled, scene, type PictureId, type Visual } from '@/shared/visual/visual';

const BIG = 1.15;
const SMALL = 0.5;

/** A word, how it is drawn, and its opposite. */
interface Opposite {
  readonly word: string;
  readonly contrary: string;
  readonly draw: (subject: PictureId) => Visual;
  readonly drawContrary: (subject: PictureId) => Visual;
  /** Other drawings of the subject that are clearly not the opposite (only positions have some). */
  readonly traps: (subject: PictureId) => readonly Visual[];
  readonly level: Difficulty;
}

const pair = (
  word: string,
  contrary: string,
  level: Difficulty,
  draw: (subject: PictureId) => Visual,
  drawContrary: (subject: PictureId) => Visual,
  traps: (subject: PictureId) => readonly Visual[],
): Opposite[] => [
  { word, contrary, draw, drawContrary, traps, level },
  { word: contrary, contrary: word, draw: drawContrary, drawContrary: draw, traps, level },
];

export const OPPOSITES: readonly Opposite[] = [
  ...pair(
    'grand',
    'petit',
    1,
    (subject) => scaled(subject, BIG),
    (subject) => scaled(subject, SMALL),
    () => [],
  ),
  ...pair(
    'le jour',
    'la nuit',
    2,
    () => picture('sun'),
    () => picture('moon'),
    () => [],
  ),
  ...pair(
    'beaucoup',
    'un seul',
    2,
    (subject) => picture(subject, 6),
    (subject) => picture(subject),
    () => [],
  ),
  ...pair(
    'chaud',
    'froid',
    3,
    () => picture('sun'),
    () => picture('snowflake'),
    () => [],
  ),
  ...pair(
    'sur',
    'sous',
    4,
    (subject) => scene(subject, 'on'),
    (subject) => scene(subject, 'under'),
    (subject) => [scene(subject, 'beside'), scene(subject, 'in'), scene(subject, 'front')],
  ),
  ...pair(
    'devant',
    'derrière',
    5,
    (subject) => scene(subject, 'front'),
    (subject) => scene(subject, 'behind'),
    (subject) => [scene(subject, 'in'), scene(subject, 'beside'), scene(subject, 'on')],
  ),
];

const SUBJECTS: readonly PictureId[] = ['cat', 'dog', 'rabbit', 'bear', 'elephant', 'pig'];
const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 2, 3: 2, 4: 3, 5: 3 };

const option = (visual: Visual, index: number): ChoiceOption => ({
  id: `drawing-${index}`,
  display: visual,
  accessibilityLabel: '',
});

/** Opposites: here is "big"; show its contrary. */
export const oppositesGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const opposite = pick(
      random,
      OPPOSITES.filter((candidate) => candidate.level <= difficulty && candidate.level >= difficulty - 1),
    );
    const subject = pick(random, SUBJECTS);
    const correct = option(opposite.drawContrary(subject), 0);
    const traps = [opposite.draw(subject), ...opposite.traps(subject)].map((visual, index) =>
      option(visual, index + 1),
    );
    const options = buildOptions(random, correct, traps, Math.min(OPTION_COUNT[difficulty], traps.length + 1));
    return {
      kind: 'choice',
      instruction: `Le contraire de « ${opposite.word} », c'est « ${opposite.contrary} ». Montre-le !`,
      speech: `Voici « ${opposite.word} ». Le contraire de « ${opposite.word} », c'est « ${opposite.contrary} ». Montre le dessin « ${opposite.contrary} ».`,
      subject: opposite.word,
      prompt: [opposite.draw(subject)],
      options: numbered(options, 'Dessin'),
      correctOptionId: correct.id,
    };
  },
};
