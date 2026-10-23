import { byLevel, DIFFICULTIES, type Difficulty } from './types';

/**
 * Gives every item to exactly one level, so a game never asks the same thing at two levels.
 * Items that fit few levels are placed first; each goes to the eligible level holding the fewest items,
 * which keeps the pools balanced. Items that fit no level are left out.
 */
export function partitionByLevel<T>(
  items: readonly T[],
  eligible: (item: T, level: Difficulty) => boolean,
): Record<Difficulty, T[]> {
  const pools = byLevel<T[]>(() => []);
  const ranked = items
    .map((item, index) => ({ item, index, levels: DIFFICULTIES.filter((level) => eligible(item, level)) }))
    .sort((a, b) => a.levels.length - b.levels.length || a.index - b.index);
  for (const { item, levels } of ranked) {
    const level = levels.reduce<Difficulty | undefined>(
      (best, candidate) => (best === undefined || pools[candidate].length < pools[best].length ? candidate : best),
      undefined,
    );
    if (level !== undefined) pools[level].push(item);
  }
  return pools;
}
