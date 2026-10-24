import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numbered, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty, Position } from '@/features/exercises/domain/types';
import { pick, randomInt, shuffle, type RandomSource } from '@/shared/lib/random';
import { coordinateName } from '@/shared/visual/CoordinatesView';
import { type CoordinateMark, coordinates } from '@/shared/visual/visual';

interface Question {
  readonly instruction: string;
  readonly prompt: ChoiceExercise['prompt'];
  readonly correct: ChoiceOption;
  readonly distractors: readonly ChoiceOption[];
  readonly options: number;
  readonly subject: string;
}

const cellOf = (random: RandomSource, cols: number, rows: number): Position => ({
  col: randomInt(random, 0, cols - 1),
  row: randomInt(random, 0, rows - 1),
});

const inside = (cols: number, rows: number) => (cell: Position) =>
  cell.col >= 0 && cell.row >= 0 && cell.col < cols && cell.row < rows;

/** The usual mistakes: column and row swapped ("C2" for "B3"), then the neighbouring cells. */
function nearCells(cell: Position, cols: number, rows: number): Position[] {
  return [
    { col: cell.row, row: cell.col },
    { col: cell.col + 1, row: cell.row },
    { col: cell.col, row: cell.row + 1 },
    { col: cell.col - 1, row: cell.row },
    { col: cell.col, row: cell.row - 1 },
    { col: cell.col + 1, row: cell.row + 1 },
    { col: cell.col - 1, row: cell.row - 1 },
    { col: cell.col + 1, row: cell.row - 1 },
    { col: cell.col - 1, row: cell.row + 1 },
  ].filter(inside(cols, rows));
}

/** "Which cell is coloured?" */
function readCell(random: RandomSource, size: number, options: number): Question {
  const cell = cellOf(random, size, size);
  const name = coordinateName(cell);
  return {
    instruction: 'Quelle case est coloriée ?',
    prompt: [coordinates(size, size, [{ ...cell, mark: 'cell' }])],
    correct: textOption(name),
    distractors: nearCells(cell, size, size)
      .map(coordinateName)
      .filter((other) => other !== name)
      .map(textOption),
    options,
    subject: name,
  };
}

/** "Where is B3?": the grids are the answers. */
function findCell(random: RandomSource): Question {
  const size = 5;
  const cell = { ...cellOf(random, size, size), mark: 'cell' } satisfies CoordinateMark;
  const name = coordinateName(cell);
  const grid = (target: Position): ChoiceOption => ({
    id: coordinateName(target),
    display: coordinates(size, size, [{ ...target, mark: 'cell' }]),
    accessibilityLabel: 'une grille',
  });
  return {
    instruction: `Sur quelle grille la case ${name} est-elle coloriée ?`,
    prompt: [],
    correct: grid(cell),
    distractors: nearCells(cell, size, size)
      .filter((other) => coordinateName(other) !== name)
      .map(grid),
    options: 3,
    subject: name,
  };
}

/** A boat 2 to 4 cells long, lying or standing. */
function boatAt(random: RandomSource, size: number, length: number): Position[] {
  const lying = pick(random, [true, false]);
  const start = {
    col: randomInt(random, 0, size - (lying ? length : 1)),
    row: randomInt(random, 0, size - (lying ? 1 : length)),
  };
  return Array.from({ length }, (_, index) =>
    lying ? { col: start.col + index, row: start.row } : { col: start.col, row: start.row + index },
  );
}

const listOf = (cells: readonly Position[]): string => cells.map(coordinateName).join(', ');

function readBoat(random: RandomSource): Question {
  const size = 8;
  const boat = boatAt(random, size, randomInt(random, 2, 4));
  const shift = (dc: number, dr: number) => boat.map((cell) => ({ col: cell.col + dc, row: cell.row + dr }));
  const swapped = boat.map((cell) => ({ col: cell.row, row: cell.col }));
  return {
    instruction: 'Sur quelles cases est le bateau ?',
    prompt: [
      coordinates(
        size,
        size,
        boat.map((cell) => ({ ...cell, mark: 'boat' })),
      ),
    ],
    correct: textOption(listOf(boat)),
    distractors: shuffle(random, [swapped, shift(1, 0), shift(0, 1), shift(-1, 0), shift(0, -1)])
      .filter((cells) => cells.every(inside(size, size)))
      .map((cells) => textOption(listOf(cells))),
    options: 3,
    subject: listOf(boat),
  };
}

/** Two boats on the sea; a shot is announced: hit or miss? */
function shoot(random: RandomSource): Question {
  const size = 8;
  const boats = [...boatAt(random, size, 3), ...boatAt(random, size, 2)];
  const occupied = new Set(boats.map(coordinateName));
  const hit = pick(random, [true, false]);
  const water = Array.from({ length: size * size }, (_, index) => ({
    col: index % size,
    row: Math.floor(index / size),
  })).filter((cell) => !occupied.has(coordinateName(cell)));
  const target = hit ? pick(random, boats) : pick(random, water);
  const name = coordinateName(target);
  const answer = occupied.has(name) ? 'touché' : "à l'eau";
  return {
    instruction: `Tir en ${name} : touché ou à l'eau ?`,
    prompt: [
      coordinates(
        size,
        size,
        boats.map((cell) => ({ ...cell, mark: 'boat' })),
      ),
    ],
    correct: textOption(answer),
    distractors: [textOption(answer === 'touché' ? "à l'eau" : 'touché')],
    options: 2,
    subject: `${name} ${listOf(boats)}`,
  };
}

const LEVELS: Record<Difficulty, (random: RandomSource) => Question> = {
  1: (random) => readCell(random, 4, 3),
  2: (random) => readCell(random, 6, 4),
  3: findCell,
  4: readBoat,
  5: shoot,
};

/** Reading coordinates on squared paper: a cell, finding a cell, a whole boat, then a game of battleships. */
export const battleshipGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const question = LEVELS[difficulty](random);
    const options = buildOptions(random, question.correct, question.distractors, question.options);
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      options: difficulty === 3 ? numbered(options, 'Grille') : options,
      correctOptionId: question.correct.id,
      subject: question.subject,
    };
  },
};
