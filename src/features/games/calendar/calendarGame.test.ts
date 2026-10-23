import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { CALENDAR_LEVELS, calendarGenerator, DAYS, MONTHS } from './calendarGame';

const generate = (difficulty: Difficulty, seed: number) =>
  calendarGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 80 }, (_, index) => index + 1);
const dayIndex = (day: string) => DAYS.indexOf(day);
const OFFSETS: Record<string, number> = { hier: -1, demain: 1, 'avant-hier': -2, 'après-demain': 2 };

describe('calendarGenerator', () => {
  it('finds the day before or after at level 1, going round the week', () => {
    for (const seed of SEEDS) {
      const exercise = generate(1, seed);
      const group = capture(exercise.instruction, /vient (?<side>après|avant) (?<day>\S+) \?$/u);
      const offset = group('side') === 'après' ? 1 : -1;
      expect(dayIndex(exercise.correctOptionId)).toBe((dayIndex(group('day')) + offset + 7) % 7);
    }
  });

  it('finds yesterday, tomorrow and the day after tomorrow at level 2', () => {
    for (const seed of SEEDS) {
      const exercise = generate(2, seed);
      const group = capture(exercise.instruction, /sommes (?<day>\S+)\. Quel jour \S+ (?<word>\S+) \?$/u);
      const offset = OFFSETS[group('word')] ?? Number.NaN;
      expect(dayIndex(exercise.correctOptionId)).toBe((dayIndex(group('day')) + offset + 7) % 7);
    }
  });

  it('knows the order of the months at level 3', () => {
    for (const seed of SEEDS) {
      const exercise = generate(3, seed);
      expect(MONTHS).toContain(exercise.correctOptionId);
    }
    expect(generate(3, 1).options).toHaveLength(4);
  });

  it('writes the article of each season', () => {
    const instructions = SEEDS.map((seed) => generate(4, seed).instruction);
    expect(instructions).toContain('Quelle saison vient après le printemps ?');
    expect(instructions).toContain("Quelle saison vient après l'hiver ?");
    expect(instructions.some((instruction) => instruction.includes('commence en'))).toBe(true);
  });

  it('asks for durations at level 5, never about February', () => {
    for (const seed of SEEDS) {
      const exercise = generate(5, seed);
      expect(exercise.instruction).not.toContain('février');
      expect(Number(exercise.correctOptionId)).toBeGreaterThan(0);
    }
  });

  it.each(DIFFICULTIES)('offers the configured number of options at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      expect(generate(difficulty, seed).options).toHaveLength(CALENDAR_LEVELS[difficulty].options);
    }
  });
});
