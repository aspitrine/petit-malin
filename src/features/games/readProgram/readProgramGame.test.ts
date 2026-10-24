import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { follow, programLines, readProgramGenerator } from './readProgramGame';

const grid = { cols: 3, rows: 3, obstacles: [] };

describe('readProgramGenerator', () => {
  it('follows blocks and stops when the robot would fall off', () => {
    expect(
      follow(grid, { col: 0, row: 0 }, [
        { direction: 'right', times: 2 },
        { direction: 'down', times: 1 },
      ]),
    ).toEqual({
      col: 2,
      row: 1,
    });
    expect(follow(grid, { col: 0, row: 0 }, [{ direction: 'up', times: 1 }])).toBeNull();
  });

  it('writes repeated blocks with their count', () => {
    expect(programLines([{ direction: 'up', times: 3 }], true)[0]?.tokens[0]).toEqual({
      kind: 'keyword',
      text: '3 fois',
    });
    expect(
      programLines(
        [
          { direction: 'up', times: 1 },
          { direction: 'left', times: 1 },
        ],
        false,
      ),
    ).toHaveLength(1);
  });

  it.each(DIFFICULTIES)('labels the cell where the robot stops at level %i', (level) => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = readProgramGenerator.generate(level, createSeededRandom(seed));
      const labels = exercise.prompt.flatMap((visual) => (visual.kind === 'board' ? visual.labels : []));
      expect(labels.map((label) => label.label).sort()).toEqual(['A', 'B', 'C']);
      expect(exercise.options.map((option) => option.id)).toContain(exercise.correctOptionId);
    }
  });
});
