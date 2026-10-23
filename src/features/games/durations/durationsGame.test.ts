import { describe, expect, it } from 'vitest';

import type { Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { clockTime, duration, durationsGenerator } from './durationsGame';

const generate = (difficulty: Difficulty, seed: number) =>
  durationsGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);

/** "16 h 05" or "1 h 35 min" or "45 min" → minutes. */
function minutesIn(written: string): number {
  const hours = /(?<h>\d+) h/u.exec(written)?.groups?.['h'] ?? '0';
  const minutes = /(?:h |^)(?<m>\d+)(?: min)?$/u.exec(written)?.groups?.['m'] ?? '0';
  return Number(hours) * 60 + Number(minutes);
}

const times = (sentence: string) => (sentence.match(/\d+ h \d+(?: min)?/gu) ?? []).map(minutesIn);

describe('formats', () => {
  it('writes times of day and durations', () => {
    expect(clockTime(16 * 60 + 5)).toBe('16 h 05');
    expect(duration(95)).toBe('1 h 35 min');
    expect(duration(120)).toBe('2 h');
    expect(duration(45)).toBe('45 min');
  });
});

describe('durationsGenerator', () => {
  it('converts to minutes or seconds at level 1', () => {
    for (const seed of SEEDS) {
      const exercise = generate(1, seed);
      const asked = /dans (?<d>.+) \?$/u.exec(exercise.instruction)?.groups?.['d'] ?? '';
      const minutes = asked.endsWith('minutes') ? Number.parseInt(asked, 10) * 60 : minutesIn(asked);
      expect(Number.parseInt(exercise.correctOptionId, 10)).toBe(minutes);
    }
  });

  it('turns minutes into hours and minutes at level 2', () => {
    for (const seed of SEEDS) {
      const exercise = generate(2, seed);
      expect(minutesIn(exercise.correctOptionId)).toBe(Number.parseInt(exercise.instruction, 10));
    }
  });

  it('finds the end time at level 3', () => {
    for (const seed of SEEDS) {
      const exercise = generate(3, seed);
      const [start = 0, length = 0] = times(exercise.instruction);
      expect(minutesIn(exercise.correctOptionId)).toBe(start + length);
    }
  });

  it('finds the elapsed time at level 4 and the start time at level 5', () => {
    for (const seed of SEEDS) {
      const elapsed = generate(4, seed);
      const [start = 0, end = 0] = times(elapsed.instruction);
      expect(minutesIn(elapsed.correctOptionId)).toBe(end - start);
      const back = generate(5, seed);
      const [arrival = 0, trip = 0] = times(back.instruction);
      expect(minutesIn(back.correctOptionId)).toBe(arrival - trip);
    }
  });
});
