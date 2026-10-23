import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { mentalMathGenerator } from './mentalMathGame';

const generate = (difficulty: Difficulty, seed: number) =>
  mentalMathGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 80 }, (_, index) => index + 1);

/** Recomputes the expected answer from the instruction only. */
function solve(instruction: string): number {
  const number = (group: string) => Number(group);
  if (instruction.startsWith('Combien faut-il')) {
    const group = capture(instruction, /ajouter à (?<part>\d+) pour faire (?<whole>\d+)/);
    return number(group('whole')) - number(group('part'));
  }
  if (instruction.startsWith('Quel est le double')) return 2 * number(capture(instruction, /(?<n>\d+)/)('n'));
  if (instruction.startsWith('Quelle est la moitié')) return number(capture(instruction, /(?<n>\d+)/)('n')) / 2;
  const group = capture(instruction, /^Combien font (?<a>\d+) (?<op>fois|divisé par) (?<b>\d+) \?$/);
  const [a, b] = [number(group('a')), number(group('b'))];
  return group('op') === 'fois' ? a * b : a / b;
}

describe('mentalMathGenerator', () => {
  it.each(DIFFICULTIES)('asks questions whose answer is right at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      expect(exercise.correctOptionId).toBe(String(solve(exercise.instruction)));
      expect(exercise.options).toHaveLength(4);
      expect(exercise.subject).toBe(exercise.instruction);
      expect(exercise.options.every((option) => Number(option.id) > 0)).toBe(true);
    }
  });

  it.each<readonly [Difficulty, RegExp]>([
    [1, /pour faire 10 \?$/],
    [2, /^(Quel est le double|Quelle est la moitié)/u],
    [3, /pour faire \d+0 \?$/],
    [5, /(fois 10|fois 100|divisé par 10) \?$/],
  ])('level %i practises its own facts', (difficulty, pattern) => {
    for (const seed of SEEDS) {
      expect(generate(difficulty, seed).instruction).toMatch(pattern);
    }
  });

  it('offers the classic mistake for complements to 100', () => {
    const complements = SEEDS.map((seed) => generate(4, seed)).filter((exercise) =>
      exercise.instruction.endsWith('pour faire 100 ?'),
    );
    expect(complements.length).toBeGreaterThan(0);
    for (const exercise of complements) {
      const answer = Number(exercise.correctOptionId);
      expect(exercise.options.map((option) => option.id)).toContain(String(answer + 10));
    }
  });

  it('offers the misplaced zero when multiplying by 10', () => {
    const exercise = SEEDS.map((seed) => generate(5, seed)).find((candidate) =>
      /^Combien font \d[1-9] fois 10 \?$/.test(candidate.instruction),
    );
    const value = Number(capture(exercise?.instruction ?? '', /font (?<n>\d+)/)('n'));
    expect(exercise?.options.map((option) => option.id)).toContain(`${Math.floor(value / 10)}0${value % 10}`);
  });
});
