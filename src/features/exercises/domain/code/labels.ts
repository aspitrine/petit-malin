import { shuffle, type RandomSource } from '@/shared/lib/random';
import type { LabelledSquare } from '@/shared/visual/visual';

import { cellKey, samePosition } from '../grid';
import type { ChoiceOption, Position } from '../types';

export const LETTERS = ['A', 'B', 'C', 'D'];

export interface LabelledCells {
  readonly labels: readonly LabelledSquare[];
  readonly options: readonly ChoiceOption[];
  readonly correctOptionId: string;
}

/** Letters the right cell and `count - 1` wrong ones (de-duplicated, in order of relevance) at random. */
export function labelCells(
  random: RandomSource,
  correct: Position,
  wrong: readonly Position[],
  count: number,
): LabelledCells {
  const seen = new Set([cellKey(correct)]);
  const distractors = wrong.filter((cell) => {
    if (seen.has(cellKey(cell))) return false;
    seen.add(cellKey(cell));
    return true;
  });
  if (distractors.length < count - 1) throw new Error('Not enough cells to label');
  const cells = shuffle(random, [correct, ...distractors.slice(0, count - 1)]);
  const labels = cells.map((cell, index) => ({ col: cell.col, row: cell.row, label: LETTERS[index] ?? '?' }));
  return {
    labels,
    options: labels.map((label) => ({
      id: label.label,
      display: { kind: 'text', text: label.label },
      accessibilityLabel: `Case ${label.label}`,
    })),
    correctOptionId: labels.find((label) => samePosition(label, correct))?.label ?? '?',
  };
}
