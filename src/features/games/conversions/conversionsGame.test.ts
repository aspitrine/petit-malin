import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { CM, conversionsGenerator, DM, G, KG, KM, M, ratio, spokenConversion } from './conversionsGame';

const generate = (difficulty: Difficulty, seed: number) =>
  conversionsGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);
const decimal = (written: string) => Number(written.replace(/\s/g, '').replace(',', '.'));

const SIZES: Record<string, number> = {
  km: 1000,
  hm: 100,
  dam: 10,
  m: 1,
  dm: 0.1,
  cm: 0.01,
  mm: 0.001,
  t: 1_000_000,
  kg: 1000,
  g: 1,
  L: 1,
  cL: 0.01,
  mL: 0.001,
};
const sizeOf = (symbol: string): number => SIZES[symbol] ?? Number.NaN;

/** Reads "2 m 35 cm = … cm" and converts the left side into the unit asked. */
function expected(caption: string): number {
  const [left = '', target = ''] = caption.split(' = … ');
  const amounts = [...left.replace(/(\d)\s(?=\d)/gu, '$1').matchAll(/(?<value>[\d,]+) (?<unit>[a-zA-Z]+)/gu)];
  const base = amounts.reduce(
    (total, match) => total + decimal(match.groups?.['value'] ?? '') * sizeOf(match.groups?.['unit'] ?? ''),
    0,
  );
  return base / sizeOf(target);
}

describe('ratio', () => {
  it('counts the small units in a big one', () => {
    expect(ratio([M, CM])).toBe(100);
    expect(ratio([KM, CM])).toBe(100_000);
    expect(ratio([DM, CM])).toBe(10);
    expect(ratio([KG, G])).toBe(1000);
  });
});

describe('spokenConversion', () => {
  it('reads the units in full', () => {
    expect(spokenConversion('2 m 35 cm = … cm')).toBe('2 mètres 35 centimètres font combien de centimètres ?');
  });
});

describe('conversionsGenerator', () => {
  it.each(DIFFICULTIES)('converts correctly at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      const caption = exercise.caption ?? '';
      const answer = capture(exercise.correctOptionId, /^(?<value>[\d\s,]+) (?<unit>\S+)$/u);
      expect(caption.endsWith(answer('unit'))).toBe(true);
      expect(decimal(answer('value'))).toBeCloseTo(expected(caption), 6);
    }
  });

  it('asks for two units at once at level 3 and a decimal answer at level 5', () => {
    for (const seed of SEEDS) {
      expect(generate(3, seed).caption).toMatch(/^\d+ \S+ \d+ \S+ = /u);
      expect(generate(5, seed).correctOptionId).toContain(',');
    }
  });

  it('reads the conversion aloud', () => {
    expect(generate(1, 1).speech).toMatch(/^Complète la conversion\. \d+ \S+ font combien de \S+ \?$/u);
  });
});
