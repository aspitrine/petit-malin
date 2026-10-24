import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { randomInt, type RandomSource } from '@/shared/lib/random';
import { keyword, line, program, word, type ProgramLine } from '@/shared/visual/visual';

interface Puzzle {
  readonly question: string;
  readonly lines: readonly ProgramLine[];
  readonly answer: number;
  /** Values found by skipping a line, running a loop once too often… */
  readonly mistakes: readonly number[];
}

const set = (indent: number, name: string, value: string): ProgramLine => line(indent, word(`${name} ← ${value}`));

const LEVELS: Record<Difficulty, (random: RandomSource) => Puzzle> = {
  1: (random) => {
    const [start, added] = [randomInt(random, 2, 9), randomInt(random, 2, 9)];
    return {
      question: 'Combien de billes à la fin ?',
      lines: [set(0, 'billes', String(start)), set(0, 'billes', `billes + ${added}`)],
      answer: start + added,
      mistakes: [start, added, start + added + 1, start + added - 1],
    };
  },
  2: (random) => {
    const [start, added, lost] = [randomInt(random, 5, 12), randomInt(random, 2, 8), randomInt(random, 2, 5)];
    return {
      question: 'Combien de billes à la fin ?',
      lines: [
        set(0, 'billes', String(start)),
        set(0, 'billes', `billes + ${added}`),
        set(0, 'billes', `billes − ${lost}`),
      ],
      answer: start + added - lost,
      mistakes: [start + added, start + added + lost, start - lost, start + added - lost + 1],
    };
  },
  3: (random) => {
    const [start, added, times] = [randomInt(random, 1, 6), randomInt(random, 2, 5), randomInt(random, 3, 4)];
    return {
      question: 'Combien de billes à la fin ?',
      lines: [
        set(0, 'billes', String(start)),
        line(0, keyword(`répète ${times} fois`)),
        set(1, 'billes', `billes + ${added}`),
      ],
      answer: start + times * added,
      mistakes: [start + added, times * added, start + (times - 1) * added, start + (times + 1) * added],
    };
  },
  4: (random) => {
    const [first, added] = [randomInt(random, 2, 6), randomInt(random, 1, 4)];
    return {
      question: 'Combien vaut a à la fin ?',
      lines: [set(0, 'a', String(first)), set(0, 'b', `a + ${added}`), set(0, 'a', 'b × 2')],
      answer: (first + added) * 2,
      mistakes: [first * 2, first + added, first, first * 2 + added, first + added + 2],
    };
  },
  5: (random) => {
    const [limit, lost, added, times] = [randomInt(random, 5, 8), randomInt(random, 3, 4), randomInt(random, 2, 3), 3];
    // Just under the limit: the first turn adds, the second one takes away, so both branches run.
    const start = randomInt(random, limit - added + 1, limit);
    let billes = start;
    let withoutCondition = start;
    let shorter = start;
    for (let index = 0; index < times; index++) {
      billes = billes > limit ? billes - lost : billes + added;
      withoutCondition += added;
      if (index < times - 1) shorter = billes;
    }
    return {
      question: 'Combien de billes à la fin ?',
      lines: [
        set(0, 'billes', String(start)),
        line(0, keyword(`répète ${times} fois`)),
        line(1, keyword('si'), word(`billes > ${limit}`)),
        set(2, 'billes', `billes − ${lost}`),
        line(1, keyword('sinon')),
        set(2, 'billes', `billes + ${added}`),
      ],
      answer: billes,
      mistakes: [withoutCondition, start - times * lost, shorter, billes + 1, billes - 1],
    };
  },
};

/** Variables: a box with a name whose content changes line after line ("billes ← billes + 2"). */
export const variablesGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const puzzle = LEVELS[difficulty](random);
    const correct = numberOption(puzzle.answer);
    const distractors = puzzle.mistakes.filter((value) => value >= 0 && value !== puzzle.answer).map(numberOption);
    return {
      kind: 'choice',
      instruction: puzzle.question,
      speech: `Lis le programme ligne par ligne. ${puzzle.question}`,
      prompt: [program(puzzle.lines)],
      options: buildOptions(random, correct, distractors, 4),
      correctOptionId: correct.id,
      subject: JSON.stringify(puzzle.lines),
    };
  },
};
