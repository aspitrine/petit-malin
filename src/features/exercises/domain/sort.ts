import type { Placement, SortExercise } from './types';

const sortedKey = (groups: readonly string[]): string => [...groups].sort().join('|');

/** Every bin holds exactly the expected groups; items left out of every bin do not count. */
export function isSortSolution(exercise: SortExercise, placements: readonly Placement[]): boolean {
  const groupOf = new Map(exercise.items.map((item) => [item.id, item.group]));
  const items = placements.map((placement) => placement.item);
  if (new Set(items).size !== items.length) return false;
  if (placements.some((placement) => !groupOf.has(placement.item))) return false;
  return exercise.bins.every((bin) => {
    const held = placements
      .filter((placement) => placement.bin === bin.id)
      .map((placement) => groupOf.get(placement.item) ?? '');
    return sortedKey(held) === sortedKey(bin.expects);
  });
}

/** One way to fill the bins: each expected group takes the first free item of that group. */
export function sortSolution(exercise: SortExercise): Placement[] {
  const used = new Set<string>();
  return exercise.bins.flatMap((bin) =>
    bin.expects.flatMap((group) => {
      const item = exercise.items.find((candidate) => candidate.group === group && !used.has(candidate.id));
      if (item === undefined) return [];
      used.add(item.id);
      return [{ item: item.id, bin: bin.id }];
    }),
  );
}
