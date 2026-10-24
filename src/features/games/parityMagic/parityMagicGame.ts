import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty, Position } from '@/features/exercises/domain/types';
import { randomInt, sample, type RandomSource } from '@/shared/lib/random';
import { columnLetter, coordinateName } from '@/shared/visual/CoordinatesView';
import { coordinates, type CoordinateMark } from '@/shared/visual/visual';

/** Random cards, then one more row and column so that every line has an even number of coloured cards. */
export function parityGrid(random: RandomSource, size: number): boolean[][] {
  const grid = Array.from({ length: size - 1 }, () =>
    Array.from({ length: size - 1 }, () => randomInt(random, 0, 1) === 1),
  );
  const withRows = grid.map((row) => row.concat(row.filter(Boolean).length % 2 === 1));
  const lastRow = Array.from(
    { length: size },
    (_, col) => withRows.filter((row) => row[col] === true).length % 2 === 1,
  );
  return [...withRows, lastRow];
}

const marks = (grid: readonly (readonly boolean[])[]): CoordinateMark[] =>
  grid.flatMap((row, rowIndex) =>
    row.flatMap((cell, col): CoordinateMark[] => (cell ? [{ col, row: rowIndex, mark: 'cell' }] : [])),
  );

type Question = 'row' | 'column' | 'card';

const LEVELS: Record<Difficulty, { size: number; question: Question }> = {
  1: { size: 3, question: 'row' },
  2: { size: 4, question: 'column' },
  3: { size: 4, question: 'card' },
  4: { size: 5, question: 'card' },
  5: { size: 6, question: 'card' },
};

const INSTRUCTIONS: Record<Question, string> = {
  row: 'Une carte a été retournée. Quelle ligne a maintenant un nombre impair de cases colorées ?',
  column: 'Une carte a été retournée. Quelle colonne a maintenant un nombre impair de cases colorées ?',
  card: 'Chaque ligne et chaque colonne avait un nombre pair de cases colorées. Quelle carte a été retournée ?',
};

/** CS Unplugged's card flip magic: parity bits find, then fix, the card that changed. */
export const parityMagicGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const { size, question } = LEVELS[difficulty];
    const grid = parityGrid(random, size);
    const flipped: Position = { col: randomInt(random, 0, size - 1), row: randomInt(random, 0, size - 1) };
    const shown = grid.map((row, rowIndex) =>
      row.map((cell, col) => (rowIndex === flipped.row && col === flipped.col ? !cell : cell)),
    );
    const others = (count: number, exclude: number) =>
      sample(
        random,
        Array.from({ length: count }, (_, index) => index).filter((index) => index !== exclude),
        2,
      );
    const answer =
      question === 'row'
        ? { correct: `ligne ${flipped.row + 1}`, wrong: others(size, flipped.row).map((row) => `ligne ${row + 1}`) }
        : question === 'column'
          ? {
              correct: `colonne ${columnLetter(flipped.col)}`,
              wrong: others(size, flipped.col).map((col) => `colonne ${columnLetter(col)}`),
            }
          : {
              correct: coordinateName(flipped),
              wrong: [
                coordinateName({ col: (flipped.col + 1) % size, row: flipped.row }),
                coordinateName({ col: flipped.col, row: (flipped.row + 1) % size }),
                coordinateName({ col: (flipped.col + 2) % size, row: (flipped.row + 1) % size }),
              ],
            };
    const correct = textOption(answer.correct);
    return {
      kind: 'choice',
      instruction: INSTRUCTIONS[question],
      prompt: [coordinates(size, size, marks(shown))],
      options: buildOptions(random, correct, answer.wrong.map(textOption), question === 'card' ? 4 : 3),
      correctOptionId: correct.id,
      subject: JSON.stringify(shown),
    };
  },
};
