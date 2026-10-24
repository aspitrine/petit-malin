import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import { networkDemonstration } from '@/features/exercises/domain/code/demonstration';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { randomInt, sample, type RandomSource } from '@/shared/lib/random';
import { network, type Comparator } from '@/shared/visual/visual';

/** Each comparator leaves the smaller number on its top wire. */
export function runNetwork(inputs: readonly number[], comparators: readonly Comparator[], biggerUp = false): number[] {
  const wires = [...inputs];
  for (const { top, bottom } of comparators) {
    const [a = 0, b = 0] = [wires[top], wires[bottom]];
    if (biggerUp ? a < b : a > b) {
      wires[top] = b;
      wires[bottom] = a;
    }
  }
  return wires;
}

const LEVELS: Record<Difficulty, { wires: number; comparators: number }> = {
  1: { wires: 3, comparators: 2 },
  2: { wires: 3, comparators: 3 },
  3: { wires: 4, comparators: 3 },
  4: { wires: 4, comparators: 5 },
  5: { wires: 5, comparators: 6 },
};

const written = (values: readonly number[]): string => values.join(' · ');

function randomComparators(random: RandomSource, wires: number, count: number): Comparator[] {
  const comparators: Comparator[] = [];
  while (comparators.length < count) {
    const top = randomInt(random, 0, wires - 2);
    const bottom = randomInt(random, top + 1, Math.min(wires - 1, top + 2));
    const previous = comparators[comparators.length - 1];
    if (previous?.top !== top || previous.bottom !== bottom) comparators.push({ top, bottom });
  }
  return comparators;
}

/** CS Unplugged's sorting network: follow the numbers through the comparators, read them top to bottom. */
export const sortingNetworkGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = LEVELS[difficulty];
    for (;;) {
      const inputs = sample(
        random,
        Array.from({ length: 20 }, (_, index) => index + 1),
        level.wires,
      );
      const comparators = randomComparators(random, level.wires, level.comparators);
      const output = runNetwork(inputs, comparators);
      // Mistakes: swapping the wrong way, stopping halfway, believing it always sorts, changing nothing.
      const wrong = [
        runNetwork(inputs, comparators, true),
        runNetwork(inputs, comparators.slice(0, -1)),
        runNetwork(inputs, comparators.slice(1)),
        [...inputs].sort((a, b) => a - b),
        inputs,
      ].map(written);
      const distinct = new Set(wrong.filter((value) => value !== written(output)));
      if (written(output) === written(inputs) || distinct.size < 2) continue;
      const correct = textOption(written(output));
      return {
        kind: 'choice',
        instruction:
          'À chaque barre, le plus petit nombre monte. Dans quel ordre sortent les nombres, de haut en bas ?',
        prompt: [network(inputs, comparators)],
        options: buildOptions(random, correct, [...distinct].map(textOption), 3),
        correctOptionId: correct.id,
        demonstration: networkDemonstration(inputs, comparators),
        subject: JSON.stringify([inputs, comparators]),
      };
    }
  },
};
