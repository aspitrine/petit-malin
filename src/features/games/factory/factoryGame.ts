import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { FactoryExercise, FactoryRule, Parcel } from '@/features/exercises/domain/types';
import { literals } from '@/shared/lib/collections';
import { pick, sample, shuffle } from '@/shared/lib/random';

const SHAPES = literals('circle', 'square', 'triangle');
const COLORS = literals('red', 'blue', 'yellow');
const SIMPLE: readonly FactoryRule[] = [...SHAPES, ...COLORS];
const ALL: readonly FactoryRule[] = [...SIMPLE, 'red-circle', 'blue-square'];
const PARCELS: readonly Parcel[] = SHAPES.flatMap((shape) => COLORS.map((color) => ({ shape, color })));

export const factoryGenerator: ExerciseGenerator<FactoryExercise> = {
  generate(level, random) {
    const pool = level === 5 ? ALL : SIMPLE;
    const rules: readonly FactoryRule[] =
      level < 4
        ? [pick(random, SIMPLE)]
        : level === 4
          ? [pick(random, SHAPES), pick(random, COLORS)]
          : sample(random, ALL, 2);
    const first = rules[0];
    const family: readonly FactoryRule[] =
      first === 'circle' || first === 'square' || first === 'triangle' ? SHAPES : COLORS;
    const options =
      level === 1
        ? family
        : shuffle(random, [
            ...rules,
            ...sample(
              random,
              pool.filter((rule) => !rules.includes(rule)),
              3 - rules.length,
            ),
          ]);
    const leftOnMatch = rules.map(() => (level === 3 || level === 5 ? random.next() < 0.5 : true));
    return {
      kind: 'factory',
      instruction: 'Trouve la règle pour ranger les colis comme dans les deux caisses modèles.',
      subject: `${rules.join('-')}:${leftOnMatch.join('-')}`,
      rules,
      leftOnMatch,
      options,
      parcels: shuffle(random, PARCELS),
    };
  },
};
