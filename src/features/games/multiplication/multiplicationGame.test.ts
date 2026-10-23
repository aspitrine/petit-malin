import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { drawFact, GROUP_LEVELS, multiplicationGenerator } from './multiplicationGame';

const generate = (difficulty: Difficulty, seed: number) =>
  multiplicationGenerator.generate(difficulty, createSeededRandom(seed));

describe('drawFact', () => {
  it.each(DIFFICULTIES)('respects the ranges of level %i', (difficulty) => {
    const level = GROUP_LEVELS[difficulty];
    for (let seed = 1; seed <= 50; seed++) {
      const fact = drawFact(createSeededRandom(seed), level);
      expect(fact.groups).toBeGreaterThanOrEqual(level.groups.min);
      expect(fact.groups).toBeLessThanOrEqual(level.groups.max);
      expect(fact.perGroup).toBeGreaterThanOrEqual(level.perGroup.min);
      expect(fact.perGroup).toBeLessThanOrEqual(level.perGroup.max);
      expect(fact.total).toBe(fact.groups * fact.perGroup);
    }
  });
});

describe('multiplicationGenerator', () => {
  it('shows baskets of objects at level 1 and asks for the total', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = generate(1, seed);
      const group = capture(
        exercise.instruction,
        /^(?<groups>\d+) paniers de (?<perGroup>\d+) \S+\. Combien de \S+ en tout \?$/,
      );
      const [groups, perGroup] = [Number(group('groups')), Number(group('perGroup'))];
      expect(exercise.prompt[0]).toMatchObject({ kind: 'groups', groups, perGroup });
      expect(exercise.correctOptionId).toBe(String(groups * perGroup));
    }
  });

  it('introduces sharing (division) from level 2', () => {
    const exercises = Array.from({ length: 40 }, (_, seed) => generate(2, seed));
    const sharing = exercises.filter((exercise) => exercise.instruction.startsWith('On partage'));
    expect(sharing.length).toBeGreaterThan(0);
    for (const exercise of sharing) {
      const group = capture(exercise.instruction, /^On partage (?<total>\d+) \S+ dans (?<baskets>\d+) paniers/);
      const [total, baskets] = [Number(group('total')), Number(group('baskets'))];
      expect(exercise.prompt[0]).toMatchObject({ kind: 'picture', count: total });
      expect(exercise.prompt[1]).toEqual({ kind: 'symbol', symbol: 'divide' });
      expect(exercise.prompt[2]).toMatchObject({ kind: 'picture', picture: 'basket', count: baskets });
      expect(Number(exercise.correctOptionId) * baskets).toBe(total);
    }
  });

  it('uses written multiplication tables at level 3', () => {
    const exercises = Array.from({ length: 40 }, (_, seed) => generate(3, seed));
    expect(new Set(exercises.map((exercise) => JSON.stringify(exercise.prompt[1])))).toEqual(
      new Set([JSON.stringify({ kind: 'symbol', symbol: 'times' })]),
    );
  });

  it.each<Difficulty>([4, 5])('mixes written tables at level %i', (difficulty) => {
    const exercises = Array.from({ length: 40 }, (_, seed) => generate(difficulty, seed));
    const symbols = new Set(exercises.map((exercise) => JSON.stringify(exercise.prompt[1])));
    expect(symbols).toEqual(
      new Set([
        JSON.stringify({ kind: 'symbol', symbol: 'times' }),
        JSON.stringify({ kind: 'symbol', symbol: 'divide' }),
      ]),
    );
    for (const exercise of exercises) {
      const group = capture(exercise.instruction, /^Combien font (?<a>\d+) (?<word>fois|divisé par) (?<b>\d+) \?$/);
      const [a, b] = [Number(group('a')), Number(group('b'))];
      const expected = group('word') === 'fois' ? a * b : a / b;
      expect(Number.isInteger(expected)).toBe(true);
      expect(exercise.correctOptionId).toBe(String(expected));
      expect(exercise.prompt[0]?.kind).toBe('text');
    }
  });

  it.each(DIFFICULTIES)('offers the configured number of options at level %i', (difficulty) => {
    expect(generate(difficulty, 7).options).toHaveLength(GROUP_LEVELS[difficulty].options);
  });
});
