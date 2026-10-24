import type { MemoryExercise } from './types';

/** Every card belongs to exactly one found pair, and both cards of a pair show the same picture. */
export function isMemorySolution(exercise: MemoryExercise, pairs: readonly (readonly [number, number])[]): boolean {
  const seen = new Set(pairs.flat());
  if (seen.size !== exercise.cards.length || pairs.length * 2 !== exercise.cards.length) return false;
  return pairs.every(([first, second]) => {
    const a = exercise.cards[first];
    const b = exercise.cards[second];
    return a !== undefined && b !== undefined && first !== second && a.pair === b.pair;
  });
}

/** The pairs in card order: what a perfect memory would find. */
export function memorySolution(exercise: MemoryExercise): [number, number][] {
  const firstOf = new Map<string, number>();
  const pairs: [number, number][] = [];
  exercise.cards.forEach((card, index) => {
    const first = firstOf.get(card.pair);
    if (first === undefined) firstOf.set(card.pair, index);
    else pairs.push([first, index]);
  });
  return pairs;
}
