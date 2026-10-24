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
