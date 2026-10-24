import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numbered } from '@/features/exercises/domain/choice';
import { robotDemonstration } from '@/features/exercises/domain/code/demonstration';
import { labelCells } from '@/features/exercises/domain/code/labels';
import { cellKey, DIRECTIONS, isInside, samePosition, step, type Grid } from '@/features/exercises/domain/grid';
import type { ChoiceExercise, ChoiceOption, Difficulty, Direction, Position } from '@/features/exercises/domain/types';
import { pick, randomInt, sample, type RandomSource } from '@/shared/lib/random';
import {
  arrow,
  board,
  keyword,
  line,
  program,
  tintToken,
  type PaintedSquare,
  type ProgramLine,
} from '@/shared/visual/visual';

type Painted = 'red' | 'blue';

/** Repeated `times` times: on a painted cell the robot goes the colour's way, elsewhere the `otherwise` way. */
export interface ColorRule {
  readonly times: number;
  readonly when: Partial<Record<Painted, Direction>>;
  readonly otherwise: Direction;
}

interface Level {
  readonly question: 'where' | 'which';
  readonly colors: readonly Painted[];
  readonly painted: number;
  readonly times: number;
}

const LEVELS: Record<Difficulty, Level> = {
  1: { question: 'where', colors: ['red'], painted: 2, times: 4 },
  2: { question: 'where', colors: ['red'], painted: 4, times: 5 },
  3: { question: 'which', colors: ['red'], painted: 4, times: 5 },
  4: { question: 'where', colors: ['red', 'blue'], painted: 5, times: 6 },
  5: { question: 'which', colors: ['red', 'blue'], painted: 5, times: 6 },
};

const COLS = 6;
const ROWS = 5;
const GRID: Grid = { cols: COLS, rows: ROWS, obstacles: [] };

/** Runs the rule; null when the robot leaves the board. */
export function applyRule(rule: ColorRule, paint: readonly PaintedSquare[], start: Position): Position[] | null {
  const trail = [start];
  let position = start;
  for (let index = 0; index < rule.times; index++) {
    const tint = paint.find((cell) => samePosition(cell, position))?.tint;
    const direction = (tint === 'red' || tint === 'blue' ? rule.when[tint] : undefined) ?? rule.otherwise;
    position = step(position, direction);
    if (!isInside(GRID, position)) return null;
    trail.push(position);
  }
  return trail;
}

export function ruleLines(rule: ColorRule): ProgramLine[] {
  const colors: readonly Painted[] = ['red', 'blue'];
  return [
    line(0, keyword(`Répète ${rule.times} fois`)),
    ...colors.flatMap((tint) => {
      const direction = rule.when[tint];
      return direction ? [line(1, keyword('si'), tintToken(tint), arrow(direction))] : [];
    }),
    line(1, keyword('sinon'), arrow(rule.otherwise)),
  ];
}

const endOf = (trail: readonly Position[] | null): Position | null => trail?.[trail.length - 1] ?? null;

function randomRule(random: RandomSource, level: Level): ColorRule {
  const otherwise = pick(random, DIRECTIONS);
  const turns = DIRECTIONS.filter((direction) => direction !== otherwise);
  const [first = 'down', second = 'up'] = sample(random, turns, 2);
  return {
    times: level.times,
    when: level.colors.length === 2 ? { red: first, blue: second } : { red: first },
    otherwise,
  };
}

/** Rules a child gets wrong: colours swapped, condition forgotten, another turn. */
const whenBlue = (rule: ColorRule): Partial<Record<Painted, Direction>> =>
  rule.when.blue === undefined ? {} : { blue: rule.when.blue };

function mistakes(rule: ColorRule): ColorRule[] {
  const red = rule.when.red ?? rule.otherwise;
  const blue = rule.when.blue;
  return [
    { ...rule, when: blue ? { red: blue, blue: red } : { red: rule.otherwise }, otherwise: red },
    { ...rule, when: {} },
    ...DIRECTIONS.filter((direction) => direction !== red && direction !== rule.otherwise).map(
      (direction): ColorRule => ({
        times: rule.times,
        when: { red: direction, ...whenBlue(rule) },
        otherwise: rule.otherwise,
      }),
    ),
    { ...rule, times: rule.times - 1 },
  ];
}

const ruleOption = (rule: ColorRule): ChoiceOption => ({
  id: JSON.stringify(rule),
  display: program(ruleLines(rule)),
  accessibilityLabel: 'un programme',
});

function attempt(random: RandomSource, level: Level): ChoiceExercise | null {
  const start = { col: randomInt(random, 0, COLS - 1), row: randomInt(random, 0, ROWS - 1) };
  const rule = randomRule(random, level);
  const free = Array.from({ length: COLS * ROWS }, (_, index) => ({
    col: index % COLS,
    row: Math.floor(index / COLS),
  }));
  const paint = sample(random, free, level.painted).map((cell, index): PaintedSquare => ({
    col: cell.col,
    row: cell.row,
    tint: level.colors[index % level.colors.length] ?? 'red',
  }));
  const trail = applyRule(rule, paint, start);
  const end = endOf(trail);
  if (!trail || !end || samePosition(end, start)) return null;
  // Every colour must change the robot's way at least once, or the condition teaches nothing.
  const used = new Set(
    trail
      .slice(0, -1)
      .flatMap((cell) => paint.filter((painted) => samePosition(painted, cell)).map((painted) => painted.tint)),
  );
  if (level.colors.some((tint) => !used.has(tint))) return null;
  const wrong = mistakes(rule).filter((other) => {
    const reached = endOf(applyRule(other, paint, start));
    return !reached || !samePosition(reached, end);
  });
  const lines = ruleLines(rule);
  const decisions = trail.slice(0, -1).map((position) => {
    const tint = paint.find((cell) => samePosition(cell, position))?.tint;
    const matched = (tint === 'red' || tint === 'blue') && rule.when[tint] !== undefined;
    const activeLine = matched ? (tint === 'blue' && rule.when.red !== undefined ? 2 : 1) : lines.length - 1;
    return {
      line: activeLine,
      caption: matched
        ? `Case ${tint === 'red' ? 'rouge' : 'bleue'} : on suit la flèche du « si ».`
        : 'La couleur ne correspond pas : on suit la flèche du « sinon ».',
    };
  });
  const demonstration = robotDemonstration(
    { cols: COLS, rows: ROWS, rocks: [], paint, labels: [], star: end },
    trail,
    lines,
    decisions,
    level.question === 'where',
  );

  if (level.question === 'where') {
    const cells = wrong
      .map((other) => endOf(applyRule(other, paint, start)))
      .filter((cell): cell is Position => cell !== null && !samePosition(cell, start) && !samePosition(cell, end));
    if (new Set(cells.map(cellKey)).size < 2) return null;
    const labelled = labelCells(random, end, cells, 3);
    return {
      kind: 'choice',
      instruction: 'Le robot suit le programme. Sur quelle case arrive-t-il ?',
      prompt: [
        program(ruleLines(rule)),
        board({ cols: COLS, rows: ROWS, robot: start, rocks: [], paint, labels: labelled.labels }),
      ],
      options: labelled.options,
      correctOptionId: labelled.correctOptionId,
      demonstration: demonstration.map((frame) => ({
        caption: frame.caption,
        visuals: frame.visuals.map((visual) =>
          visual.kind === 'board' ? { ...visual, labels: labelled.labels } : visual,
        ),
      })),
      subject: JSON.stringify([start, paint, rule]),
    };
  }
  const distractors = wrong.filter((other) => other.times === rule.times).map(ruleOption);
  if (distractors.length < 2) return null;
  const correct = ruleOption(rule);
  const options = buildOptions(random, correct, distractors, 3);
  return {
    kind: 'choice',
    instruction: 'Quel programme amène le robot sur l’étoile ?',
    prompt: [board({ cols: COLS, rows: ROWS, robot: start, star: end, rocks: [], paint, labels: [] })],
    options: numbered(options, 'Programme'),
    correctOptionId: correct.id,
    demonstration,
    subject: JSON.stringify([start, paint, rule]),
  };
}

/** "Si… sinon": the robot looks at the colour of its cell before every move. */
export const colorRulesGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    for (let tries = 0; tries < 2000; tries++) {
      const exercise = attempt(random, LEVELS[difficulty]);
      if (exercise) return exercise;
    }
    throw new Error('No colour rule found');
  },
};
