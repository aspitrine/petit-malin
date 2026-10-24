import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { commandLines, draw, drawingKey, turtleLoopsGenerator, type TurtleCommand } from './turtleLoopsGame';

const square: TurtleCommand[] = [
  {
    op: 'repeat',
    times: 4,
    body: [
      { op: 'forward', steps: 2 },
      { op: 'turn', side: 'right' },
    ],
  },
];

describe('turtleLoopsGenerator', () => {
  it('draws a square with a loop', () => {
    expect(draw(square)).toEqual([
      { col: 0, row: 0 },
      { col: 2, row: 0 },
      { col: 2, row: 2 },
      { col: 0, row: 2 },
      { col: 0, row: 0 },
    ]);
  });

  it('recognises the same drawing traced the other way round', () => {
    const left: TurtleCommand[] = [
      {
        op: 'repeat',
        times: 4,
        body: [
          { op: 'turn', side: 'left' },
          { op: 'forward', steps: 2 },
        ],
      },
    ];
    expect(drawingKey(draw(left))).toBe(drawingKey(draw(square)));
  });

  it('indents the body of a loop', () => {
    expect(commandLines(square).map((line) => line.indent)).toEqual([0, 1, 1]);
  });

  it.each(DIFFICULTIES)('offers three different drawings or programs at level %i', (level) => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = turtleLoopsGenerator.generate(level, createSeededRandom(seed));
      expect(new Set(exercise.options.map((option) => option.id)).size).toBe(3);
      expect(exercise.options[0]?.display.kind).toBe(level === 5 ? 'program' : 'turtle');
    }
  });
});

describe('level 1 variety', () => {
  it('offers open and closed paths with at least four different patterns', () => {
    const patterns = new Set<string>();
    for (let seed = 0; seed < 40; seed++) {
      const exercise = turtleLoopsGenerator.generate(1, createSeededRandom(seed));
      const option = exercise.options.find((candidate) => candidate.id === exercise.correctOptionId);
      if (option?.display.kind !== 'turtle') throw new Error('Expected a turtle drawing');
      const points = option.display.points;
      const first = points[0];
      const last = points[points.length - 1];
      const closed = first?.col === last?.col && first?.row === last?.row;
      const width = Math.max(...points.map((point) => point.col)) - Math.min(...points.map((point) => point.col));
      const height = Math.max(...points.map((point) => point.row)) - Math.min(...points.map((point) => point.row));
      patterns.add(`${closed}:${points.length}:${width === height}`);
    }
    expect(patterns.size).toBeGreaterThanOrEqual(4);
  });
});

it.each(DIFFICULTIES)('keeps one grid scale for every drawing and playback at level %i', (level) => {
  const exercise = turtleLoopsGenerator.generate(level, createSeededRandom(17));
  const drawings = [...exercise.prompt, ...exercise.options.map((option) => option.display)].filter(
    (visual) => visual.kind === 'turtle',
  );
  const canvas = drawings[0]?.canvas;
  expect(canvas).toBeDefined();
  for (const drawing of drawings) expect(drawing.canvas).toEqual(canvas);
  for (const frame of exercise.correction ?? []) {
    const drawing = frame.visuals.find((visual) => visual.kind === 'turtle');
    expect(drawing?.canvas).toEqual(canvas);
  }
});
