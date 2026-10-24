import type { FactoryExercise, FactoryRule, Parcel } from '../types';

export const FACTORY_LABELS: Record<FactoryRule, string> = {
  red: 'rouge',
  blue: 'bleu',
  yellow: 'jaune',
  circle: 'rond',
  square: 'carré',
  triangle: 'triangulaire',
  'red-circle': 'rouge ET rond',
  'blue-square': 'bleu ET carré',
};

export function matchesRule(parcel: Parcel, rule: FactoryRule): boolean {
  switch (rule) {
    case 'red':
    case 'blue':
    case 'yellow':
      return parcel.color === rule;
    case 'circle':
    case 'square':
    case 'triangle':
      return parcel.shape === rule;
    case 'red-circle':
      return parcel.color === 'red' && parcel.shape === 'circle';
    case 'blue-square':
      return parcel.color === 'blue' && parcel.shape === 'square';
  }
}

/** Each machine adds a left/right decision to the parcel's route. */
export function parcelRoute(parcel: Parcel, rules: readonly FactoryRule[], leftOnMatch: readonly boolean[]): string {
  return rules.map((rule, index) => (matchesRule(parcel, rule) === leftOnMatch[index] ? 'G' : 'D')).join('');
}

export function isFactorySolution(
  exercise: FactoryExercise,
  rules: readonly FactoryRule[],
  leftOnMatch: readonly boolean[],
): boolean {
  return (
    rules.length === exercise.rules.length &&
    leftOnMatch.length === exercise.rules.length &&
    rules.every((rule, index) => rule === exercise.rules[index] && leftOnMatch[index] === exercise.leftOnMatch[index])
  );
}

export const FACTORY_RULES: readonly FactoryRule[] = [
  'red',
  'blue',
  'yellow',
  'circle',
  'square',
  'triangle',
  'red-circle',
  'blue-square',
];

const EXAMPLES_PER_BIN = 3;

const featuresOf = (parcels: readonly Parcel[]) => new Set(parcels.flatMap((parcel) => [parcel.shape, parcel.color]));

/**
 * The model bins: up to three varied parcels on each side, so the rule can be read from them alone.
 * The matching side varies what the rule ignores (red circle, red square, red triangle for "red");
 * the other side prefers near misses that share a feature with it (a blue circle next to the red ones).
 * Whatever the options, the examples then rule out every other rule of the factory.
 */
export function factoryExamples(exercise: FactoryExercise, station: number): Parcel[] {
  const target = exercise.rules[station];
  if (!target) return [];
  const examples: Parcel[] = [];
  for (const side of [true, false]) {
    for (let count = 0; count < EXAMPLES_PER_BIN; count++) {
      const picked = examples.filter((parcel) => matchesRule(parcel, target) === side);
      const seen = featuresOf(picked);
      const matching = featuresOf(examples.filter((parcel) => matchesRule(parcel, target)));
      const score = (parcel: Parcel) =>
        [parcel.shape, parcel.color].filter((feature) => !seen.has(feature)).length * 2 +
        (side ? 0 : [parcel.shape, parcel.color].filter((feature) => matching.has(feature)).length);
      const candidates = exercise.parcels.filter(
        (parcel) => matchesRule(parcel, target) === side && !examples.includes(parcel),
      );
      const best = candidates.reduce<Parcel | undefined>(
        (current, parcel) => (current === undefined || score(parcel) > score(current) ? parcel : current),
        undefined,
      );
      if (best === undefined || (picked.length > 0 && score(best) === 0)) break;
      examples.push(best);
    }
  }
  for (const rule of FACTORY_RULES) {
    if (examples.some((parcel) => matchesRule(parcel, target) !== matchesRule(parcel, rule))) continue;
    const witness = exercise.parcels.find((parcel) => matchesRule(parcel, target) !== matchesRule(parcel, rule));
    if (witness) examples.push(witness);
  }
  return examples;
}
