import { at } from '../lib/collections';
import type { RandomSource } from '../lib/random';

/** Random source replaying the given values in a loop. */
export function sequenceRandom(values: readonly number[]): RandomSource {
  let index = 0;
  return { next: () => at(values, index++ % values.length) };
}
