import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty, Position } from '@/features/exercises/domain/types';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { SOLIDS, type SolidKind, solid, squares } from '@/shared/visual/visual';

export const SOLID_NAMES: Record<SolidKind, string> = {
  cube: 'cube',
  cuboid: 'pavé droit',
  pyramid: 'pyramide',
  prism: 'prisme',
  cylinder: 'cylindre',
  cone: 'cône',
  sphere: 'boule',
};

type Polyhedron = 'cube' | 'cuboid' | 'pyramid' | 'prism';
const POLYHEDRA: readonly Polyhedron[] = ['cube', 'cuboid', 'pyramid', 'prism'];

export const COUNTS: Record<Polyhedron, { readonly faces: number; readonly edges: number; readonly vertices: number }> =
  {
    cube: { faces: 6, edges: 12, vertices: 8 },
    cuboid: { faces: 6, edges: 12, vertices: 8 },
    pyramid: { faces: 5, edges: 8, vertices: 5 },
    prism: { faces: 5, edges: 9, vertices: 6 },
  };

/** What tells each solid apart from the others. */
const DESCRIPTIONS: Record<SolidKind, string> = {
  cube: '6 faces carrées, toutes pareilles',
  cuboid: '6 faces rectangulaires',
  pyramid: 'une base carrée et 4 faces triangulaires',
  prism: '2 faces triangulaires et 3 faces rectangulaires',
  cylinder: '2 disques et une face courbe',
  cone: 'un disque et une pointe',
  sphere: 'aucune face plate',
};

const cells = (...points: readonly (readonly [number, number])[]): Position[] =>
  points.map(([col, row]) => ({ col, row }));

/** Nets of a cube (they fold) and arrangements of six squares that do not. */
export const CUBE_NETS: readonly { readonly cells: readonly Position[]; readonly folds: boolean }[] = [
  { cells: cells([1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]), folds: true },
  { cells: cells([0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2]), folds: true },
  { cells: cells([0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]), folds: true },
  { cells: cells([1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]), folds: true },
  { cells: cells([0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]), folds: true },
  { cells: cells([0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]), folds: true },
  { cells: cells([0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]), folds: false },
  { cells: cells([1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1]), folds: false },
  { cells: cells([0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1]), folds: false },
  { cells: cells([0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [3, 1]), folds: false },
  { cells: cells([0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]), folds: false },
];

const solidOption = (kind: SolidKind): ChoiceOption => ({
  id: kind,
  display: solid(kind),
  accessibilityLabel: SOLID_NAMES[kind],
});

interface Question {
  readonly instruction: string;
  readonly prompt: ChoiceExercise['prompt'];
  readonly correct: ChoiceOption;
  readonly distractors: readonly ChoiceOption[];
  readonly options: number;
  readonly subject: string;
}

function count(random: RandomSource, what: 'faces' | 'edges' | 'vertices'): Question {
  const kind = pick(random, POLYHEDRA);
  const answer = COUNTS[kind][what];
  const word = { faces: 'faces', edges: 'arêtes', vertices: 'sommets' }[what];
  return {
    instruction: `Combien ce solide a-t-il de ${word} ?`,
    prompt: [solid(kind)],
    correct: numberOption(answer),
    distractors: shuffle(
      random,
      [4, 5, 6, 8, 9, 10, 12].filter((n) => n !== answer),
    ).map(numberOption),
    options: 4,
    subject: `${what} ${kind}`,
  };
}

const LEVELS: Record<Difficulty, (random: RandomSource) => Question> = {
  1: (random) => {
    const kind = pick(random, SOLIDS);
    return {
      instruction: "Comment s'appelle ce solide ?",
      prompt: [solid(kind)],
      correct: textOption(SOLID_NAMES[kind]),
      distractors: shuffle(
        random,
        SOLIDS.filter((other) => other !== kind),
      ).map((other) => textOption(SOLID_NAMES[other])),
      options: 4,
      subject: `name ${kind}`,
    };
  },
  2: (random) => count(random, 'faces'),
  3: (random) => count(random, pick(random, ['edges', 'vertices'] satisfies ('edges' | 'vertices')[])),
  4: (random) => {
    const kind = pick(random, SOLIDS);
    return {
      instruction: `Quel solide a ${DESCRIPTIONS[kind]} ?`,
      prompt: [],
      correct: solidOption(kind),
      distractors: shuffle(
        random,
        SOLIDS.filter((other) => other !== kind),
      ).map(solidOption),
      options: 4,
      subject: `describe ${kind}`,
    };
  },
  5: (random) => {
    const net = pick(random, CUBE_NETS);
    const answer = net.folds ? 'oui' : 'non';
    const cols = Math.max(...net.cells.map((cell) => cell.col)) + 1;
    const rows = Math.max(...net.cells.map((cell) => cell.row)) + 1;
    return {
      instruction: 'Ce patron permet-il de fabriquer un cube ?',
      prompt: [squares(cols, rows, net.cells)],
      correct: textOption(answer),
      distractors: [textOption(net.folds ? 'non' : 'oui')],
      options: 2,
      subject: `net ${JSON.stringify(net.cells)}`,
    };
  },
};

/** Naming solids, counting faces, edges and vertices, recognising a solid from its faces, nets of a cube. */
export const solidsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const question = LEVELS[difficulty](random);
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      options: buildOptions(random, question.correct, question.distractors, question.options),
      correctOptionId: question.correct.id,
      subject: question.subject,
    };
  },
};
