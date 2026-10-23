import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { PLACE_VALUE_LEVELS, placeValueGenerator, reversed, valueOf } from './placeValueGame';

const generate = (difficulty: Difficulty, seed: number) =>
  placeValueGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);

const PART_VALUES: Record<string, number> = { unité: 1, dizaine: 10, centaine: 100 };

describe('placeValueGenerator', () => {
  it.each<readonly [Difficulty, number, number]>([
    [1, 10, 99],
    [2, 100, 599],
  ])('shows base-ten material for a number at level %i', (difficulty, min, max) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      const [visual] = exercise.prompt;
      expect(visual?.kind).toBe('baseTen');
      const value = visual?.kind === 'baseTen' ? valueOf(visual.places) : Number.NaN;
      expect(exercise.correctOptionId).toBe(String(value));
      expect(value).toBeGreaterThanOrEqual(min);
      expect(value).toBeLessThanOrEqual(max + 99);
    }
  });

  it('offers the digits read backwards as a trap', () => {
    const exercises = SEEDS.map((seed) => generate(1, seed)).filter(
      (exercise) => reversed(exercise.correctOptionId) !== exercise.correctOptionId,
    );
    for (const exercise of exercises) {
      expect(exercise.options.map((option) => option.id)).toContain(String(Number(reversed(exercise.correctOptionId))));
    }
  });

  it('asks for the digit of an order at level 3', () => {
    for (const seed of SEEDS) {
      const exercise = generate(3, seed);
      const group = capture(exercise.instruction, /chiffre des (?<order>\S+) de (?<n>\d{3}) \?$/u);
      const digits = group('n');
      const index = { centaines: 0, dizaines: 1, unités: 2 }[group('order')] ?? -1;
      expect(exercise.correctOptionId).toBe(digits.charAt(index));
      expect(exercise.options.map((option) => option.id).sort()).toEqual(digits.split('').sort());
    }
  });

  it('rebuilds a number from its parts in any order at level 4', () => {
    for (const seed of SEEDS) {
      const exercise = generate(4, seed);
      const parts = [...(exercise.caption ?? '').matchAll(/(\d+) (unité|dizaine|centaine)s?/gu)];
      expect(parts).toHaveLength(3);
      const value = parts.reduce((sum, [, count, order]) => sum + Number(count) * (PART_VALUES[order ?? ''] ?? 0), 0);
      expect(exercise.correctOptionId).toBe(String(value));
    }
  });

  it('counts the tens or hundreds of a 4-digit number at level 5', () => {
    const questions = SEEDS.map((seed) => generate(5, seed)).filter((exercise) =>
      exercise.instruction.startsWith('Combien'),
    );
    expect(questions.length).toBeGreaterThan(0);
    for (const exercise of questions) {
      const group = capture(exercise.instruction, /de (?<order>dizaines|centaines) en tout dans (?<n>[\d ]+) \?$/u);
      const number = Number(group('n').replace(/ /gu, ''));
      expect(exercise.correctOptionId).toBe(String(Math.floor(number / (group('order') === 'dizaines' ? 10 : 100))));
    }
  });

  it('writes big numbers with a thousands separator', () => {
    const exercise = SEEDS.map((seed) => generate(5, seed)).find(
      (candidate) => Number(candidate.correctOptionId) >= 1000,
    );
    const correct = exercise?.options.find((option) => option.id === exercise.correctOptionId);
    expect(correct?.display.kind === 'text' ? correct.display.text : '').toContain('\u00A0');
  });

  it.each(DIFFICULTIES)('offers the configured number of options at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      expect(generate(difficulty, seed).options).toHaveLength(PLACE_VALUE_LEVELS[difficulty].options);
    }
  });
});
