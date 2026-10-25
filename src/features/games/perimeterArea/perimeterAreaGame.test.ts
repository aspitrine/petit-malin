import { describe, expect, it } from 'vitest';

import type { Difficulty, Position } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { figure, hasHole, perimeterAreaGenerator, perimeterOf } from './perimeterAreaGame';

const generate = (difficulty: Difficulty, seed: number) =>
  perimeterAreaGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const numbersIn = (sentence: string) => (sentence.match(/\d+/gu) ?? []).map(Number);
const valueOf = (option: string) => Number.parseInt(option, 10);

const ring: Position[] = [
  { col: 0, row: 0 },
  { col: 1, row: 0 },
  { col: 2, row: 0 },
  { col: 0, row: 1 },
  { col: 2, row: 1 },
  { col: 0, row: 2 },
  { col: 1, row: 2 },
  { col: 2, row: 2 },
];

function cellsOf(difficulty: Difficulty, seed: number): readonly Position[] {
  const [visual] = generate(difficulty, seed).prompt;
  return visual?.kind === 'squares' ? visual.cells : [];
}

describe('figures', () => {
  it('measures the perimeter of a figure', () => {
    expect(perimeterOf([{ col: 0, row: 0 }])).toBe(4);
    expect(perimeterOf(ring)).toBe(16);
  });

  it('detects holes and never draws one', () => {
    expect(hasHole(ring)).toBe(true);
    expect(hasHole(ring.slice(0, 5))).toBe(false);
    for (const seed of SEEDS) {
      expect(hasHole(figure(createSeededRandom(seed), 10))).toBe(false);
    }
  });
});

describe('perimeterAreaGenerator', () => {
  it.each<Difficulty>([1, 2, 3, 4, 5])('always finds enough wrong answers at level %i', (level) => {
    // 6 × 3 has the same area and perimeter: one trap is the answer itself.
    const random = createSeededRandom(1);
    for (let draw = 0; draw < 300; draw++) {
      const exercise = perimeterAreaGenerator.generate(level, random);
      expect(new Set(exercise.options.map((option) => option.id)).size).toBe(exercise.options.length);
    }
  });

  it('counts the squares at level 1 and the sides at level 2', () => {
    for (const seed of SEEDS) {
      expect(valueOf(generate(1, seed).correctOptionId)).toBe(cellsOf(1, seed).length);
      expect(valueOf(generate(2, seed).correctOptionId)).toBe(perimeterOf(cellsOf(2, seed)));
    }
  });

  it('computes the area of a rectangle in cm² at level 3', () => {
    for (const seed of SEEDS) {
      const exercise = generate(3, seed);
      const [length = 0, width = 0] = numbersIn(exercise.instruction);
      expect(exercise.correctOptionId).toBe(`${length * width} cm²`);
    }
  });

  it('computes the perimeter of a square or a rectangle at level 4', () => {
    for (const seed of SEEDS) {
      const exercise = generate(4, seed);
      const [length = 0, width = length] = numbersIn(exercise.instruction);
      expect(exercise.correctOptionId).toBe(`${2 * (length + width)} cm`);
    }
  });

  it('finds the missing side at level 5', () => {
    for (const seed of SEEDS) {
      const exercise = generate(5, seed);
      const [known = 0, width = 0] = numbersIn(exercise.instruction);
      const expected = exercise.instruction.includes('aire') ? known / width : known / 2 - width;
      expect(exercise.correctOptionId).toBe(`${expected} cm`);
    }
  });
});
