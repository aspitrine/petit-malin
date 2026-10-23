/** Narrows away `null`/`undefined`, failing the test with a clear message instead of using `!`. */
export function defined<T>(value: T | null | undefined, what = 'value'): T {
  if (value === null || value === undefined) {
    throw new Error(`Expected ${what} to be defined`);
  }
  return value;
}

/** Matches `text` against a pattern with named groups and returns a getter that fails on missing groups. */
export function capture(text: string, pattern: RegExp): (group: string) => string {
  const groups = defined(pattern.exec(text), `a match of ${pattern} in "${text}"`).groups ?? {};
  return (group) => defined(groups[group], `group "${group}"`);
}
