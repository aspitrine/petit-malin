import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numbered } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { reversed } from '@/shared/lib/collections';
import { randomInt, type RandomSource } from '@/shared/lib/random';
import { coordinates, line, program, word, type CoordinateMark, type ProgramLine } from '@/shared/visual/visual';

/** A picture: one array of booleans (coloured or not) per row. */
export type Picture = readonly (readonly boolean[])[];

/** CS Unplugged's run-length code: the length of each run, starting with blank cells (maybe 0). */
export function encodeRow(row: readonly boolean[]): number[] {
  const runs: number[] = [];
  let current = false;
  let length = 0;
  for (const cell of row) {
    if (cell === current) {
      length++;
    } else {
      runs.push(length);
      current = cell;
      length = 1;
    }
  }
  runs.push(length);
  return runs;
}

const codeText = (row: readonly boolean[]): string => encodeRow(row).join(', ');

const codeLines = (picture: Picture): ProgramLine[] => picture.map((row) => line(0, word(codeText(row))));

const pictureKey = (picture: Picture): string =>
  picture.map((row) => row.map((cell) => (cell ? '1' : '0')).join('')).join('/');

const pictureVisual = (picture: Picture) =>
  coordinates(
    picture[0]?.length ?? 0,
    picture.length,
    picture.flatMap((row, rowIndex) =>
      row.flatMap((cell, col): CoordinateMark[] => (cell ? [{ col, row: rowIndex, mark: 'cell' }] : [])),
    ),
  );

function randomPicture(random: RandomSource, cols: number, rows: number): Picture {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => randomInt(random, 0, 1) === 1));
}

/** Confusions: colours swapped on a row, a row shifted, the picture mirrored. */
function mistakes(random: RandomSource, picture: Picture): Picture[] {
  const row = randomInt(random, 0, picture.length - 1);
  const swapRow = picture.map((cells, index) => (index === row ? cells.map((cell) => !cell) : cells));
  const shiftRow = picture.map((cells, index) => (index === row ? [...cells.slice(1), cells[0] ?? false] : cells));
  const mirrored = picture.map((cells) => reversed(cells));
  const upsideDown = reversed(picture);
  return [swapRow, mirrored, shiftRow, upsideDown, picture.map((cells) => cells.map((cell) => !cell))];
}

const pictureOption = (picture: Picture): ChoiceOption => ({
  id: pictureKey(picture),
  display: pictureVisual(picture),
  accessibilityLabel: 'une image',
});

const codeOption = (picture: Picture): ChoiceOption => ({
  id: pictureKey(picture),
  display: program(codeLines(picture)),
  accessibilityLabel: picture.map(codeText).join(' ; '),
});

const SIZES: Record<Difficulty, { cols: number; rows: number }> = {
  1: { cols: 5, rows: 1 },
  2: { cols: 3, rows: 3 },
  3: { cols: 4, rows: 4 },
  4: { cols: 4, rows: 3 },
  5: { cols: 5, rows: 5 },
};

/** Pictures are numbers: each row is coded by the lengths of its blank and coloured runs. */
export const pixelsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const { cols, rows } = SIZES[difficulty];
    let picture = randomPicture(random, cols, rows);
    let wrong = mistakes(random, picture).filter((other) => pictureKey(other) !== pictureKey(picture));
    // A blank picture, or one so regular that its mistakes look the same, is drawn again.
    while (picture.every((row) => row.every((cell) => !cell)) || new Set(wrong.map(pictureKey)).size < 2) {
      picture = randomPicture(random, cols, rows);
      wrong = mistakes(random, picture).filter((other) => pictureKey(other) !== pictureKey(picture));
    }
    const key = pictureKey(picture);
    if (difficulty === 4) {
      const correct = codeOption(picture);
      const options = buildOptions(random, correct, wrong.map(codeOption), 3);
      return {
        kind: 'choice',
        instruction: 'Quel code décrit cette image ? Chaque ligne commence par les cases blanches.',
        prompt: [pictureVisual(picture)],
        options: numbered(options, 'Code'),
        correctOptionId: correct.id,
        subject: key,
      };
    }
    const correct = pictureOption(picture);
    const options = buildOptions(random, correct, wrong.map(pictureOption), 3);
    return {
      kind: 'choice',
      instruction: 'Quelle image correspond au code ? Chaque ligne commence par les cases blanches.',
      prompt: [program(codeLines(picture))],
      options: numbered(options, 'Image'),
      correctOptionId: correct.id,
      subject: key,
    };
  },
};
