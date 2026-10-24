import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import { demoFrame } from '@/features/exercises/domain/code/demonstration';
import type { ChoiceExercise, Difficulty, DemonstrationFrame } from '@/features/exercises/domain/types';
import { randomInt, type RandomSource } from '@/shared/lib/random';
import { keyword, line, program, word, type ProgramLine, type VariableMarble } from '@/shared/visual/visual';

interface ValueStep {
  readonly line: number;
  readonly values: Readonly<Record<string, number>>;
}

interface Puzzle {
  readonly steps: readonly ValueStep[];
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
      steps: [
        { line: 0, values: { billes: start } },
        { line: 1, values: { billes: start + added } },
      ],
      lines: [set(0, 'billes', String(start)), set(0, 'billes', `billes + ${added}`)],
      answer: start + added,
      mistakes: [start, added, start + added + 1, start + added - 1],
    };
  },
  2: (random) => {
    const [start, added, lost] = [randomInt(random, 5, 12), randomInt(random, 2, 8), randomInt(random, 2, 5)];
    return {
      question: 'Combien de billes à la fin ?',
      steps: [
        { line: 0, values: { billes: start } },
        { line: 1, values: { billes: start + added } },
        { line: 2, values: { billes: start + added - lost } },
      ],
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
      steps: [
        { line: 0, values: { billes: start } },
        ...Array.from({ length: times }, (_, index) => ({ line: 2, values: { billes: start + (index + 1) * added } })),
      ],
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
      steps: [
        { line: 0, values: { a: first } },
        { line: 1, values: { a: first, b: first + added } },
        { line: 2, values: { a: (first + added) * 2, b: first + added } },
      ],
      lines: [set(0, 'a', String(first)), set(0, 'b', `a + ${added}`), set(0, 'a', 'b × 2')],
      answer: (first + added) * 2,
      mistakes: [first * 2, first + added, first, first * 2 + added, first + added + 2],
    };
  },
  5: (random) => {
    const [limit, lost, added, times] = [randomInt(random, 5, 8), randomInt(random, 3, 4), randomInt(random, 2, 3), 3];
    // Just under the limit: the first turn adds, the second one takes away, so both branches run.
    const start = randomInt(random, limit - added + 1, limit);
    const steps: ValueStep[] = [{ line: 0, values: { billes: start } }];
    let billes = start;
    let withoutCondition = start;
    let shorter = start;
    for (let index = 0; index < times; index++) {
      const over = billes > limit;
      steps.push({ line: 2, values: { billes } });
      billes = over ? billes - lost : billes + added;
      steps.push({ line: over ? 3 : 5, values: { billes } });
      withoutCondition += added;
      if (index < times - 1) shorter = billes;
    }
    return {
      question: 'Combien de billes à la fin ?',
      steps,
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

function variableFrames(puzzle: Puzzle): DemonstrationFrame[] {
  const names = [...new Set(puzzle.steps.flatMap((step) => Object.keys(step.values)))];
  const maxima = names.map((name) => Math.max(...puzzle.steps.map((step) => step.values[name] ?? 0)));
  const seen = new Set<string>();
  const capture = (step: ValueStep, caption: string) => {
    const boxes = names.map((name) => ({ name, value: step.values[name] ?? 0 }));
    const marbles = maxima.flatMap((max, box) =>
      Array.from({ length: max }, (_, index): VariableMarble => {
        const id = `${box}-${index}`;
        const inside = index < (boxes[box]?.value ?? 0);
        if (inside) seen.add(id);
        return { id, box, index, status: inside ? 'inside' : seen.has(id) ? 'removed' : 'reserve' };
      }),
    );
    return demoFrame(
      caption,
      { kind: 'program', lines: puzzle.lines, activeLine: step.line },
      { kind: 'variables', boxes, marbles },
    );
  };
  const frames = [capture({ line: -1, values: {} }, 'On suit le contenu des boîtes pendant le programme.')];
  for (const step of puzzle.steps)
    frames.push(capture(step, 'Les billes entrent ou sortent selon l’instruction surlignée.'));
  const last = puzzle.steps[puzzle.steps.length - 1];
  if (last)
    frames.push(capture({ ...last, line: -1 }, 'Le programme est terminé. On lit la valeur dans la bonne boîte.'));
  return frames;
}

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
      correction: variableFrames(puzzle),
      subject: JSON.stringify(puzzle.lines),
    };
  },
};
