import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numbered, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, shuffle, type RandomSource } from '@/shared/lib/random';
import { angle } from '@/shared/visual/visual';

export type AngleKind = 'aigu' | 'droit' | 'obtus';

export const kindOf = (degrees: number): AngleKind => (degrees < 90 ? 'aigu' : degrees === 90 ? 'droit' : 'obtus');

const KIND_NAMES: Record<AngleKind, string> = { aigu: 'angle aigu', droit: 'angle droit', obtus: 'angle obtus' };

/** Turned at random, so that a right angle is not always "a corner at the bottom left". */
const rotation = (random: RandomSource): number => randomInt(random, 0, 23) * 15;
const arm = (random: RandomSource): number => randomInt(random, 6, 10) / 10;

interface Question {
  readonly instruction: string;
  readonly prompt: ChoiceExercise['prompt'];
  readonly correct: ChoiceOption;
  readonly distractors: readonly ChoiceOption[];
  readonly degrees: number;
}

/** Name an angle among right / not right, or acute / right / obtuse. */
function name(random: RandomSource, degrees: number, kinds: readonly string[], answer: string): Question {
  return {
    instruction: kinds.length === 2 ? 'Est-ce un angle droit ?' : 'Cet angle est-il aigu, droit ou obtus ?',
    prompt: [angle(degrees, rotation(random), arm(random))],
    correct: textOption(answer),
    distractors: kinds.filter((kind) => kind !== answer).map(textOption),
    degrees,
  };
}

/** The angles are the answers; their labels follow their place on screen, never their size. */
function drawnOption(random: RandomSource, degrees: number, shortArm: boolean): ChoiceOption {
  return {
    id: String(degrees),
    display: angle(degrees, rotation(random), shortArm ? 0.55 : arm(random)),
    accessibilityLabel: 'un angle',
  };
}

const RIGHT = ['angle droit', 'pas un angle droit'];

const LEVELS: Record<Difficulty, (random: RandomSource) => Question> = {
  1: (random) => {
    const degrees = pick(random, [true, false]) ? 90 : pick(random, [30, 45, 60, 120, 135, 150]);
    return name(random, degrees, RIGHT, degrees === 90 ? 'angle droit' : 'pas un angle droit');
  },
  2: (random) => {
    const degrees = pick(random, [randomInt(random, 5, 14) * 5, 90, randomInt(random, 22, 32) * 5]);
    return name(random, degrees, Object.values(KIND_NAMES), KIND_NAMES[kindOf(degrees)]);
  },
  3: (random) => {
    const [biggest = 150, ...others] = shuffle(random, [30, 55, 80, 105, 130, 155])
      .slice(0, 3)
      .sort((a, b) => b - a);
    return {
      instruction: 'Quel angle est le plus grand ?',
      prompt: [],
      // The biggest angle gets the shortest arms: the length of the arms does not count.
      correct: drawnOption(random, biggest, true),
      distractors: others.map((degrees) => drawnOption(random, degrees, false)),
      degrees: biggest,
    };
  },
  4: (random) => ({
    instruction: 'Quel angle est droit ?',
    prompt: [],
    correct: drawnOption(random, 90, false),
    distractors: [randomInt(random, 14, 16) * 5, randomInt(random, 20, 23) * 5].map((degrees) =>
      drawnOption(random, degrees, false),
    ),
    degrees: 90,
  }),
  5: (random) => {
    const degrees = pick(random, [randomInt(random, 15, 17) * 5, 90, randomInt(random, 19, 21) * 5]);
    return name(random, degrees, Object.values(KIND_NAMES), KIND_NAMES[kindOf(degrees)]);
  },
};

/** Right angle or not, acute / right / obtuse, comparing, finding the right angle, close to a right angle. */
export const anglesGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const question = LEVELS[difficulty](random);
    const options = buildOptions(random, question.correct, question.distractors, question.distractors.length + 1);
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      options: question.prompt.length > 0 ? options : numbered(options, 'Angle'),
      correctOptionId: question.correct.id,
      subject: `${question.instruction} ${question.degrees} ${JSON.stringify(question.prompt)}`,
    };
  },
};
