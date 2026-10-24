import { literals } from '@/shared/lib/collections';

/** French school years, from the first year of nursery school (3 years old) to the last year of primary school. */
export const GRADES = literals('PS', 'MS', 'GS', 'CP', 'CE1', 'CE2', 'CM1', 'CM2');
export type Grade = (typeof GRADES)[number];

/** Reads a grade from a route parameter. */
export function parseGrade(value: unknown): Grade | undefined {
  return GRADES.find((grade) => grade === value);
}

/** Categories without a curriculum. */
const OPEN_CATEGORIES: ReadonlySet<string> = new Set(['logic', 'code']);

/**
 * The grades a game is meant for: its own list, or the year matching its entry age and the next one.
 * Logic puzzles and programming have no curriculum: they stay open to every older child.
 */
export function gradesOf(game: {
  readonly grades?: readonly Grade[];
  readonly minAge: number;
  readonly category: string;
}): readonly Grade[] {
  if (game.grades) return game.grades;
  const entry = Math.max(0, game.minAge - 3);
  return OPEN_CATEGORIES.has(game.category) ? GRADES.slice(entry) : GRADES.slice(entry, entry + 2);
}
