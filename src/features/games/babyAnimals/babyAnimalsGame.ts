import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, sample, type RandomSource } from '@/shared/lib/random';
import type { PictureId } from '@/shared/visual/visual';

import { namedOf, pictureOption } from '../nurseryWords';

export interface Animal {
  readonly picture: PictureId;
  /** The baby, with its article: "le poussin". */
  readonly baby: string;
  /** Written as children's books do: « bêê », « grrr ». */
  readonly cry: string;
  /**
   * The cry as the narrator should say it. Speech engines spell out what is not a word
   * ("b, e accent circonflexe…"): doubled letters and words without a vowel are rewritten as plain syllables.
   */
  readonly spoken?: string;
}

export const ANIMALS: readonly Animal[] = [
  { picture: 'cow', baby: 'le veau', cry: 'meuh' },
  { picture: 'cat', baby: 'le chaton', cry: 'miaou' },
  { picture: 'dog', baby: 'le chiot', cry: 'ouaf ouaf' },
  { picture: 'sheep', baby: "l'agneau", cry: 'bêê', spoken: 'bè, bè' },
  { picture: 'hen', baby: 'le poussin', cry: 'cot cot codet' },
  { picture: 'pig', baby: 'le porcelet', cry: 'groin groin' },
  { picture: 'horse', baby: 'le poulain', cry: 'hiiii', spoken: 'hi hi hi hi' },
  { picture: 'frog', baby: 'le têtard', cry: 'coâ coâ', spoken: 'coa, coa' },
  { picture: 'wolf', baby: 'le louveteau', cry: 'ahouuu', spoken: 'a-hou' },
  { picture: 'mouse', baby: 'le souriceau', cry: 'couic couic' },
  { picture: 'bear', baby: "l'ourson", cry: 'grrr', spoken: 'greuh' },
  { picture: 'rabbit', baby: 'le lapereau', cry: 'snif snif' },
  { picture: 'elephant', baby: "l'éléphanteau", cry: 'pouuu', spoken: 'pou, pou' },
];

/** Cries for the youngest, babies' names later; more animals to choose from at each level. */
const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 3, 4: 4, 5: 4 };
/** Animals asked at each level: farm first. */
const FIRST_ANIMALS: Record<Difficulty, number> = { 1: 7, 2: 9, 3: 7, 4: 10, 5: ANIMALS.length };

/** Animals and their babies: who says "meuh"? Whose baby is the chick? */
export const babyAnimalsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const pool = ANIMALS.slice(0, FIRST_ANIMALS[difficulty]);
    const animal = pick(random, pool);
    const others = sample(
      random,
      pool.filter((candidate) => candidate !== animal),
      OPTION_COUNT[difficulty] - 1,
    );
    const askCry = difficulty <= 2;
    return {
      kind: 'choice',
      instruction: askCry ? `Qui fait « ${animal.cry} » ?` : `${capitalized(animal.baby)} est le petit de qui ?`,
      ...(askCry ? { speech: `Qui fait ${animal.spoken ?? animal.cry} ?` } : {}),
      subject: animal.picture,
      prompt: [],
      options: buildOptions(
        random,
        pictureOption(namedOf(animal.picture)),
        others.map((other) => pictureOption(namedOf(other.picture))),
        OPTION_COUNT[difficulty],
      ),
      correctOptionId: animal.picture,
    };
  },
};

function capitalized(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
