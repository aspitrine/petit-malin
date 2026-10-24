import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numbered } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import {
  arrow,
  keyword,
  line,
  program,
  word,
  type ProgramLine,
  type Square,
  type TurtleCanvas,
} from '@/shared/visual/visual';

import { turtleFrames } from './turtlePlayback';

export type TurtleCommand =
  | { readonly op: 'forward'; readonly steps: number }
  | { readonly op: 'turn'; readonly side: 'left' | 'right' }
  | { readonly op: 'repeat'; readonly times: number; readonly body: readonly TurtleCommand[] };

const forward = (steps: number): TurtleCommand => ({ op: 'forward', steps });
const right: TurtleCommand = { op: 'turn', side: 'right' };
const left: TurtleCommand = { op: 'turn', side: 'left' };
const repeat = (times: number, ...body: readonly TurtleCommand[]): TurtleCommand => ({ op: 'repeat', times, body });

/** Headings clockwise from "towards the right of the screen". */
const HEADINGS: readonly Square[] = [
  { col: 1, row: 0 },
  { col: 0, row: 1 },
  { col: -1, row: 0 },
  { col: 0, row: -1 },
];

/** The corners of the turtle's path; it starts at (0, 0) looking right. */
export function draw(commands: readonly TurtleCommand[]): Square[] {
  const points: Square[] = [{ col: 0, row: 0 }];
  let heading = 0;
  const run = (list: readonly TurtleCommand[]) => {
    for (const command of list) {
      switch (command.op) {
        case 'forward': {
          const from = points[points.length - 1] ?? { col: 0, row: 0 };
          const direction = HEADINGS[heading] ?? { col: 1, row: 0 };
          points.push({ col: from.col + direction.col * command.steps, row: from.row + direction.row * command.steps });
          break;
        }
        case 'turn':
          heading = (heading + (command.side === 'right' ? 1 : 3)) % 4;
          break;
        case 'repeat':
          for (let index = 0; index < command.times; index++) run(command.body);
          break;
      }
    }
  };
  run(commands);
  return points;
}

/** Same drawing wherever it starts: the segments, as a set, once moved to the top-left corner. */
export function drawingKey(points: readonly Square[]): string {
  const minCol = Math.min(...points.map((point) => point.col));
  const minRow = Math.min(...points.map((point) => point.row));
  const moved = points.map((point) => ({ col: point.col - minCol, row: point.row - minRow }));
  const units = new Set<string>();
  moved.slice(1).forEach((point, index) => {
    const from = moved[index] ?? point;
    const length = Math.abs(point.col - from.col) + Math.abs(point.row - from.row);
    for (let unit = 0; unit < length; unit++) {
      const a = {
        col: from.col + Math.sign(point.col - from.col) * unit,
        row: from.row + Math.sign(point.row - from.row) * unit,
      };
      const b = { col: a.col + Math.sign(point.col - from.col), row: a.row + Math.sign(point.row - from.row) };
      const [first, second] = [`${a.col},${a.row}`, `${b.col},${b.row}`].sort();
      units.add(`${first}-${second}`);
    }
  });
  return [...units].sort().join(' ');
}

export function commandLines(commands: readonly TurtleCommand[], indent = 0): ProgramLine[] {
  return commands.flatMap((command): ProgramLine[] => {
    switch (command.op) {
      case 'forward':
        return [line(indent, keyword('avance'), word(command.steps))];
      case 'turn':
        return [line(indent, keyword('tourne'), arrow(command.side))];
      case 'repeat':
        return [line(indent, keyword(`répète ${command.times} fois`)), ...commandLines(command.body, indent + 1)];
    }
  });
}

interface Shape {
  /** The program, then programs a child could confuse it with. */
  readonly correct: readonly TurtleCommand[];
  readonly mistakes: readonly (readonly TurtleCommand[])[];
}

const SHAPES: Record<Difficulty, (random: RandomSource) => Shape> = {
  1: (random) => {
    const side = randomInt(random, 1, 3);
    const turn = pick(random, [right, left]);
    const other = turn === right ? left : right;
    const corner = [forward(side), turn, forward(side)];
    const square = [repeat(4, forward(side), turn)];
    const open = [repeat(3, forward(side), turn)];
    const stair = [repeat(2, forward(side), turn, forward(side), other)];
    const rectangle = [repeat(2, forward(side + 1), turn, forward(side), turn)];
    const variants: readonly Shape[] = [
      { correct: square, mistakes: [open, corner, stair] },
      { correct: corner, mistakes: [[forward(side)], open, square] },
      { correct: open, mistakes: [corner, square, stair] },
      { correct: stair, mistakes: [corner, square, open] },
      { correct: rectangle, mistakes: [square, open, corner] },
    ];
    return pick(random, variants);
  },
  2: (random) => {
    const [long, short] = [randomInt(random, 2, 3), 1];
    return {
      correct: [repeat(2, forward(long), right, forward(short), right)],
      mistakes: [
        [repeat(1, forward(long), right, forward(short), right)],
        [repeat(2, forward(long), right, forward(long), right)],
        [repeat(2, forward(long), right, forward(short), left)],
        [repeat(3, forward(long), right, forward(short), right)],
      ],
    };
  },
  3: (random) => {
    const steps = randomInt(random, 3, 4);
    return {
      correct: [repeat(steps, forward(1), left, forward(1), right)],
      mistakes: [
        [repeat(steps, forward(1), right, forward(1), left)],
        [repeat(steps - 1, forward(1), left, forward(1), right)],
        [repeat(steps, forward(2), left, forward(1), right)],
        [repeat(steps, forward(1), left, forward(1), left)],
      ],
    };
  },
  4: (random) => {
    const squares = randomInt(random, 2, 3);
    return {
      correct: [repeat(squares, repeat(4, forward(1), right), forward(2))],
      mistakes: [
        [repeat(squares, repeat(4, forward(1), right), forward(1))],
        [repeat(squares + 1, repeat(4, forward(1), right), forward(2))],
        [repeat(squares, repeat(3, forward(1), right), forward(2))],
        [repeat(squares, repeat(4, forward(2), right), forward(2))],
      ],
    };
  },
  5: (random) => {
    const arms = pick(random, [2, 3, 4]);
    return {
      correct: [repeat(arms, forward(2), repeat(2, right, forward(1)), left)],
      mistakes: [
        [repeat(arms, forward(2), repeat(2, right, forward(1)), right)],
        [repeat(arms, forward(1), repeat(2, right, forward(1)), left)],
        [repeat(arms + 1, forward(2), repeat(2, right, forward(1)), left)],
        [repeat(arms, forward(2), repeat(3, right, forward(1)), left)],
      ],
    };
  },
};

const drawingOption = (commands: readonly TurtleCommand[], canvas: TurtleCanvas): ChoiceOption => {
  const points = draw(commands);
  return { id: drawingKey(points), display: { kind: 'turtle', points, canvas }, accessibilityLabel: 'un dessin' };
};

const programOption = (commands: readonly TurtleCommand[], points: string): ChoiceOption => ({
  id: points,
  display: program(commandLines(commands)),
  accessibilityLabel: 'un programme',
});

/** Logo's turtle: predict the drawing of a loop, then of loops inside loops; level 5 reads the drawing back. */
export const turtleLoopsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const shape = SHAPES[difficulty](random);
    const correctKey = drawingKey(draw(shape.correct));
    const different = shape.mistakes.filter((mistake) => drawingKey(draw(mistake)) !== correctKey);
    const allPoints = [shape.correct, ...different].flatMap(draw);
    const canvas: TurtleCanvas = {
      minCol: Math.min(...allPoints.map((point) => point.col)),
      minRow: Math.min(...allPoints.map((point) => point.row)),
      maxCol: Math.max(...allPoints.map((point) => point.col)),
      maxRow: Math.max(...allPoints.map((point) => point.row)),
    };
    if (difficulty === 5) {
      const correct = programOption(shape.correct, correctKey);
      const options = buildOptions(
        random,
        correct,
        different.map((mistake) => programOption(mistake, drawingKey(draw(mistake)))),
        3,
      );
      return {
        kind: 'choice',
        instruction: 'Quel programme a fait ce dessin ? La tortue part du point vert vers la droite.',
        prompt: [{ kind: 'turtle', points: draw(shape.correct), canvas }],
        options: numbered(options, 'Programme'),
        correctOptionId: correct.id,
        correction: turtleFrames(shape.correct, commandLines(shape.correct), canvas),
        subject: correctKey,
      };
    }
    const correct = drawingOption(shape.correct, canvas);
    const options = buildOptions(
      random,
      correct,
      different.map((commands) => drawingOption(commands, canvas)),
      3,
    );
    return {
      kind: 'choice',
      instruction: 'La tortue part du point vert vers la droite. Quel dessin fait-elle ?',
      prompt: [program(commandLines(shape.correct))],
      options: numbered(options, 'Dessin'),
      correctOptionId: correct.id,
      correction: turtleFrames(shape.correct, commandLines(shape.correct), canvas),
      subject: correctKey,
    };
  },
};
