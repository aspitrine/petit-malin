import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { CONJUGATION_LEVELS, conjugationGenerator } from './conjugationGame';

const generate = (difficulty: Difficulty, seed: number) =>
  conjugationGenerator.generate(difficulty, createSeededRandom(seed));

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);

describe('conjugationGenerator', () => {
  it.each<readonly [Difficulty, string]>([
    [1, 'présent'],
    [2, 'présent'],
    [3, 'futur'],
    [4, 'imparfait'],
    [5, 'passé composé'],
  ])('asks for the tense of level %i (%s)', (difficulty, tense) => {
    for (const seed of SEEDS) {
      const exercise = generate(difficulty, seed);
      const group = capture(exercise.instruction, /^Conjugue le verbe (?<verb>\S+) au (?<tense>.+)\.$/);
      expect(group('tense')).toBe(tense);
      expect(exercise.prompt).toEqual([{ kind: 'text', text: group('verb') }]);
    }
  });

  it('only uses "être" and "avoir" at level 1', () => {
    const verbs = new Set(SEEDS.map((seed) => capture(generate(1, seed).instruction, /verbe (?<verb>\S+)/)('verb')));
    expect(verbs).toEqual(new Set(['être', 'avoir']));
  });

  it('shows the sentence with a blank and the subject agreeing with the answer', () => {
    for (const seed of SEEDS) {
      const exercise = generate(2, seed);
      expect(exercise.caption).toMatch(/^(Je|J'|Tu|Il|Elle|On|Nous|Vous|Ils|Elles) ?___ .+\.$/u);
      expect(exercise.subject).toBe(exercise.caption);
    }
  });

  it('elides "je" before a vowel', () => {
    const elided = SEEDS.map((seed) => generate(1, seed)).filter(
      (exercise) => exercise.caption?.startsWith("J'") === true,
    );
    expect(elided.length).toBeGreaterThan(0);
    for (const exercise of elided) {
      expect(exercise.correctOptionId).toMatch(/^[aeiouéè]/u);
    }
  });

  it('conjugates "nous" regularly', () => {
    const answers = SEEDS.map((seed) => generate(2, seed)).filter(
      (exercise) => exercise.caption?.startsWith('Nous') === true,
    );
    expect(answers.length).toBeGreaterThan(0);
    for (const exercise of answers) {
      expect(exercise.correctOptionId).toMatch(/ons$/);
    }
  });

  it('builds the compound past with "avoir"', () => {
    for (const seed of SEEDS) {
      expect(generate(5, seed).correctOptionId).toMatch(/^(ai|as|a|avons|avez|ont) \S+$/);
    }
  });

  it.each(DIFFICULTIES)('offers the configured number of options at level %i', (difficulty) => {
    for (const seed of SEEDS) {
      expect(generate(difficulty, seed).options).toHaveLength(CONJUGATION_LEVELS[difficulty].options);
    }
  });
});
