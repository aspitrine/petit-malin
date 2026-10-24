import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { coordinateName } from '@/shared/visual/CoordinatesView';

import { parityGrid, parityMagicGenerator } from './parityMagicGame';

const even = (cells: readonly boolean[]) => cells.filter(Boolean).length % 2 === 0;

describe('parityMagicGenerator', () => {
  it('adds parity cards so every row and column is even', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const grid = parityGrid(createSeededRandom(seed), 5);
      expect(grid.every(even)).toBe(true);
      expect(grid.every((_, col) => even(grid.map((row) => row[col] === true)))).toBe(true);
    }
  });

  it.each(DIFFICULTIES)('finds the odd line or the flipped card at level %i', (level) => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = parityMagicGenerator.generate(level, createSeededRandom(seed));
      const prompt = exercise.prompt[0];
      if (prompt?.kind !== 'coordinates') throw new Error('coordinates expected');
      const coloured = (col: number, row: number) => prompt.marks.some((mark) => mark.col === col && mark.row === row);
      const oddRows = Array.from({ length: prompt.rows }, (_, row) => row).filter(
        (row) => !even(Array.from({ length: prompt.cols }, (_, col) => coloured(col, row))),
      );
      const oddCols = Array.from({ length: prompt.cols }, (_, col) => col).filter(
        (col) => !even(Array.from({ length: prompt.rows }, (_, row) => coloured(col, row))),
      );
      expect(oddRows).toHaveLength(1);
      expect(oddCols).toHaveLength(1);
      const card = coordinateName({ col: oddCols[0] ?? 0, row: oddRows[0] ?? 0 });
      expect([card, `ligne ${(oddRows[0] ?? 0) + 1}`, `colonne ${card.charAt(0)}`]).toContain(exercise.correctOptionId);
    }
  });
});
