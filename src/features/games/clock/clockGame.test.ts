import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { clockGenerator, formatTime, readingTraps, spokenTime, timeOf } from './clockGame';

const generate = (difficulty: Difficulty, seed: number) =>
  clockGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);

describe('time helpers', () => {
  it.each<readonly [number, number, string, string]>([
    [3, 0, '3 h', '3 heures'],
    [1, 5, '1 h 05', '1 heure 5'],
    [12, 45, '12 h 45', '12 heures 45'],
    [0, 30, '12 h 30', '12 heures 30'],
    [13, 15, '1 h 15', '1 heure 15'],
  ])('%i:%i is written "%s" and said "%s"', (hours, minutes, written, spoken) => {
    expect(formatTime(timeOf(hours, minutes))).toBe(written);
    expect(spokenTime(timeOf(hours, minutes))).toBe(spoken);
  });

  it('wraps around the clock face', () => {
    expect(formatTime(timeOf(0, -15))).toBe('11 h 45');
    expect(formatTime(timeOf(11, 75))).toBe('12 h 15');
  });

  it('offers the classic reading mistakes', () => {
    const traps = readingTraps(timeOf(3, 45)).map(formatTime);
    expect(traps).toContain('3 h 09');
    expect(traps).toContain('4 h 45');
    expect(traps).toContain('9 h 15');
    expect(traps).toContain('3 h 15');
  });
});

describe('clockGenerator', () => {
  it.each<readonly [Difficulty, RegExp]>([
    [1, /^\d+ h$/],
    [2, /^\d+ h( 30)?$/],
    [3, /^\d+ h (15|30|45)$/],
    [4, /^\d+ h \d[05]$/],
  ])('shows the clock and asks to read it at level %i', (difficulty, answer) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      expect(exercise.correctOptionId).toMatch(answer);
      const [visual] = exercise.prompt;
      const shown = visual?.kind === 'clock' ? formatTime(timeOf(visual.hours, visual.minutes)) : undefined;
      expect(shown).toBe(exercise.correctOptionId);
    }
  });

  it('asks for the time after a duration at level 5', () => {
    for (const seed of SEEDS) {
      const exercise = generate(5, seed);
      const group = capture(exercise.caption ?? '', /\+ (?<d>\d+) (?<unit>min|h)$/);
      const duration = group('unit') === 'h' ? 60 : Number(group('d'));
      const [visual] = exercise.prompt;
      const start = visual?.kind === 'clock' ? timeOf(visual.hours, visual.minutes) : Number.NaN;
      expect(exercise.correctOptionId).toBe(formatTime(timeOf(0, start + duration)));
    }
  });

  it.each(DIFFICULTIES)('offers different times at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const ids = generate(difficulty, seed).options.map((option) => option.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeGreaterThanOrEqual(3);
    }
  });
});
