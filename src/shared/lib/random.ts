import { at, type Defined } from './collections';

/** Source of uniformly distributed numbers in [0, 1). Injected so generators stay deterministic in tests. */
export interface RandomSource {
  next(): number;
}

export function randomInt(random: RandomSource, min: number, max: number): number {
  if (max < min) {
    throw new RangeError(`Invalid range [${min}, ${max}]`);
  }
  return min + Math.floor(random.next() * (max - min + 1));
}

export function pick<T extends Defined>(random: RandomSource, items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error('Cannot pick from an empty list');
  }
  return at(items, randomInt(random, 0, items.length - 1));
}

/** Returns a new, shuffled array: every element gets a random sort key. */
export function shuffle<T>(random: RandomSource, items: readonly T[]): T[] {
  return items
    .map((item) => ({ item, key: random.next() }))
    .sort((a, b) => a.key - b.key)
    .map(({ item }) => item);
}

export function sample<T>(random: RandomSource, items: readonly T[], count: number): T[] {
  if (count < 0 || count > items.length) {
    throw new RangeError(`Cannot sample ${count} items from a list of ${items.length}`);
  }
  return shuffle(random, items).slice(0, count);
}

/** Mulberry32: tiny, fast, seedable PRNG. */
export function createSeededRandom(seed: number): RandomSource {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
  };
}

const MAX_SCRAMBLES = 10;

/** Shuffles a copy, avoiding (when possible) handing over the items already in order. */
export function scramble<T>(random: RandomSource, items: readonly T[]): T[] {
  let result = shuffle(random, items);
  for (let attempt = 0; attempt < MAX_SCRAMBLES && result.every((item, index) => item === items[index]); attempt++) {
    result = shuffle(random, items);
  }
  return result;
}
