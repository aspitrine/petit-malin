import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import { cellKey, DIRECTIONS, growCells, isInside, step } from '@/features/exercises/domain/grid';
import type { ChoiceExercise, ChoiceOption, Difficulty, Position } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import { squares, type Visual } from '@/shared/visual/visual';

const COLS = 7;
const ROWS = 5;

/** Number of cell sides on the outline: four per cell, minus two per pair of touching cells. */
export function perimeterOf(cells: readonly Position[]): number {
  const filled = new Set(cells.map(cellKey));
  return cells
    .flatMap((cell) => DIRECTIONS.map((direction) => step(cell, direction)))
    .filter((neighbour) => !filled.has(cellKey(neighbour))).length;
}

/** An empty cell closed on its four sides: the perimeter would then have an inner part. */
export function hasHole(cells: readonly Position[]): boolean {
  const filled = new Set(cells.map(cellKey));
  return cells
    .flatMap((cell) => DIRECTIONS.map((direction) => step(cell, direction)))
    .some(
      (empty) =>
        !filled.has(cellKey(empty)) && DIRECTIONS.every((direction) => filled.has(cellKey(step(empty, direction)))),
    );
}

/** A connected figure without holes on a 7 × 5 squared paper. */
export function figure(random: RandomSource, count: number): Position[] {
  const board = { cols: COLS, rows: ROWS, obstacles: [] };
  const start = { col: randomInt(random, 2, COLS - 3), row: randomInt(random, 1, ROWS - 2) };
  const cells = growCells(random, start, count, (cell) => isInside(board, cell));
  return hasHole(cells) ? figure(random, count) : cells;
}

interface Question {
  readonly instruction: string;
  readonly prompt: readonly Visual[];
  readonly answer: ChoiceOption;
  readonly traps: readonly ChoiceOption[];
  /** The figure drawn, or the dimensions given: never twice in a session. */
  readonly subject: string;
}

const measure = (value: number, unit: string) => textOption(`${value} ${unit}`);

/** "Combien de carreaux mesure l'aire ?" — counted on the paper. */
function countArea(random: RandomSource): Question {
  const cells = figure(random, randomInt(random, 4, 9));
  const area = cells.length;
  return {
    instruction: "Quelle est l'aire de la figure, en carreaux ?",
    prompt: [squares(COLS, ROWS, cells)],
    answer: measure(area, 'carreaux'),
    traps: [perimeterOf(cells), area + 1, area - 1, area + 2].map((value) => measure(value, 'carreaux')),
    subject: cells.map(cellKey).join(' '),
  };
}

/** "Quel est le périmètre ?" — the sides of the outline, counted in sides of a square. */
function countPerimeter(random: RandomSource): Question {
  const cells = figure(random, randomInt(random, 5, 10));
  const perimeter = perimeterOf(cells);
  return {
    instruction: 'Quel est le périmètre de la figure, en côtés de carreau ?',
    prompt: [squares(COLS, ROWS, cells)],
    answer: measure(perimeter, 'côtés'),
    traps: [cells.length, perimeter + 2, perimeter - 2, perimeter + 4].map((value) => measure(value, 'côtés')),
    subject: cells.map(cellKey).join(' '),
  };
}

interface Rectangle {
  readonly length: number;
  readonly width: number;
}

const rectangle = (random: RandomSource): Rectangle => {
  const width = randomInt(random, 2, 8);
  return { length: randomInt(random, width + 1, 12), width };
};

/** Area of a rectangle: length × width, in cm² (not the perimeter, not cm). */
function rectangleArea(random: RandomSource): Question {
  const { length, width } = rectangle(random);
  const area = length * width;
  return {
    instruction: `Un rectangle mesure ${length} cm de long et ${width} cm de large. Quelle est son aire ?`,
    prompt: [],
    answer: measure(area, 'cm²'),
    // 6 × 3: the perimeter is also 18, so a table neighbour stands in.
    traps: [
      measure(2 * (length + width), 'cm²'),
      measure(area, 'cm'),
      measure(length + width, 'cm²'),
      measure(area + width, 'cm²'),
    ],
    subject: `aire ${length} ${width}`,
  };
}

/** Perimeter of a rectangle or a square: all the sides, in cm. */
function rectanglePerimeter(random: RandomSource): Question {
  if (pick(random, [true, false])) {
    const side = randomInt(random, 3, 12);
    return {
      instruction: `Un carré mesure ${side} cm de côté. Quel est son périmètre ?`,
      prompt: [],
      answer: measure(4 * side, 'cm'),
      traps: [measure(side * side, 'cm'), measure(2 * side, 'cm'), measure(4 * side, 'cm²'), measure(3 * side, 'cm')],
      subject: `carré ${side}`,
    };
  }
  const { length, width } = rectangle(random);
  const perimeter = 2 * (length + width);
  return {
    instruction: `Un rectangle mesure ${length} cm de long et ${width} cm de large. Quel est son périmètre ?`,
    prompt: [],
    answer: measure(perimeter, 'cm'),
    // 6 × 3: the area is also 18, so a forgotten side stands in.
    traps: [
      measure(length * width, 'cm'),
      measure(length + width, 'cm'),
      measure(perimeter, 'cm²'),
      measure(2 * length + width, 'cm'),
    ],
    subject: `périmètre ${length} ${width}`,
  };
}

/** Lengths a child may find by mixing the operations, kept when they are whole and positive. */
const wholeTraps = (values: readonly number[]): ChoiceOption[] =>
  values.filter((value) => value > 0 && Number.isInteger(value)).map((value) => measure(value, 'cm'));

/** The missing side, from the area or from the perimeter. */
function missingSide(random: RandomSource): Question {
  const { length, width } = rectangle(random);
  if (pick(random, [true, false])) {
    const area = length * width;
    return {
      instruction: `Un rectangle a une aire de ${area} cm² et une largeur de ${width} cm. Quelle est sa longueur ?`,
      prompt: [],
      answer: measure(length, 'cm'),
      traps: wholeTraps([area - width, area / 2 - width, area * width, length + 1]),
      subject: `longueur aire ${length} ${width}`,
    };
  }
  const perimeter = 2 * (length + width);
  return {
    instruction: `Un rectangle a un périmètre de ${perimeter} cm et une largeur de ${width} cm. Quelle est sa longueur ?`,
    prompt: [],
    answer: measure(length, 'cm'),
    traps: wholeTraps([perimeter - width, perimeter - 2 * width, perimeter / 2, length + 1]),
    subject: `longueur périmètre ${length} ${width}`,
  };
}

type Draw = (random: RandomSource) => Question;

/** Counting squares, counting sides, then the rectangle formulas, then a missing side (CM1 → CM2). */
export const PERIMETER_AREA_LEVELS: Record<Difficulty, { readonly draws: readonly Draw[]; readonly options: number }> =
  {
    1: { draws: [countArea], options: 3 },
    2: { draws: [countPerimeter], options: 3 },
    3: { draws: [rectangleArea], options: 4 },
    4: { draws: [rectanglePerimeter], options: 4 },
    5: { draws: [missingSide], options: 4 },
  };

export const perimeterAreaGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = PERIMETER_AREA_LEVELS[difficulty];
    const question = pick(random, level.draws)(random);
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: question.prompt,
      options: buildOptions(random, question.answer, question.traps, level.options),
      correctOptionId: question.answer.id,
      subject: question.subject,
    };
  },
};
