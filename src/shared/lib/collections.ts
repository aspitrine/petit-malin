/**
 * Builds a readonly tuple of literal values without a `const` assertion:
 * the `const` type parameter keeps `'a' | 'b'` instead of widening to `string`.
 */
export function literals<const T extends readonly string[]>(...values: T): T {
  return values;
}

/** Any value except `null` and `undefined`. */
export type Defined = string | number | boolean | bigint | symbol | object;

/** Bounds-checked element access: fails loudly instead of silently yielding `undefined`. */
export function at<T extends Defined>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) {
    throw new RangeError(`Index ${index} is out of bounds (length ${items.length})`);
  }
  return item;
}

export function last<T extends Defined>(items: readonly T[]): T {
  return at(items, items.length - 1);
}

/** A reversed copy (Hermes has no `toReversed`). */
export function reversed<T>(items: readonly T[]): T[] {
  return items.reduceRight<T[]>((copy, item) => {
    copy.push(item);
    return copy;
  }, []);
}
