import { shuffle, type RandomSource } from '@/shared/lib/random';
import { text } from '@/shared/visual/visual';

import type { ChoiceOption } from './types';

/**
 * Builds a shuffled list of `count` options containing the correct one.
 * Distractors are de-duplicated and taken in the given order (callers order them by relevance).
 */
export function buildOptions(
  random: RandomSource,
  correct: ChoiceOption,
  distractors: readonly ChoiceOption[],
  count: number,
): ChoiceOption[] {
  const seen = new Set<string>([correct.id]);
  const unique = distractors.filter((option) => {
    if (seen.has(option.id)) return false;
    seen.add(option.id);
    return true;
  });
  if (unique.length < count - 1) {
    throw new Error(`Not enough distractors: need ${count - 1}, got ${unique.length}`);
  }
  return shuffle(random, [correct, ...unique.slice(0, count - 1)]);
}

export function numberOption(value: number): ChoiceOption {
  return { id: String(value), display: text(value), accessibilityLabel: String(value) };
}

/** A written answer (a word, a verb form…), identified by its spelling. */
export function textOption(value: string): ChoiceOption {
  return { id: value, display: text(value), accessibilityLabel: value };
}

/** Drawings have no name: they are read out by their place on screen ("Dessin 2"). */
export function numbered(options: readonly ChoiceOption[], label: string): ChoiceOption[] {
  return options.map((option, index) => ({
    id: option.id,
    display: option.display,
    accessibilityLabel: `${label} ${index + 1}`,
  }));
}
