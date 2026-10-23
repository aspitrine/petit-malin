import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { DEFAULT_SESSION_OPTIONS } from '@/features/session/application/GameSessionService';
import { createSeededRandom } from '@/shared/lib/random';

import { HOMOPHONE_PAIRS, HOMOPHONE_SENTENCES } from './homophoneSentences';
import { homophonePools, homophonesGenerator } from './homophonesGame';

const generate = (difficulty: Difficulty, seed: number) =>
  homophonesGenerator.generate(difficulty, createSeededRandom(seed));

const MIN_SENTENCES_PER_LEVEL = DEFAULT_SESSION_OPTIONS.roundsPerSession + 3;

describe('homophone sentences', () => {
  it('have one blank, never at the start, and an answer from their pair', () => {
    for (const item of HOMOPHONE_SENTENCES) {
      expect(item.sentence.split('___')).toHaveLength(2);
      expect(item.sentence.startsWith('___')).toBe(false);
      expect(HOMOPHONE_PAIRS[item.pair]).toContain(item.answer);
    }
  });

  it('are all different', () => {
    const sentences = HOMOPHONE_SENTENCES.map((item) => item.sentence);
    expect(new Set(sentences).size).toBe(sentences.length);
  });

  it('use both words of every pair', () => {
    for (const [pair, words] of Object.entries(HOMOPHONE_PAIRS)) {
      const answers = new Set(HOMOPHONE_SENTENCES.filter((item) => item.pair === pair).map((item) => item.answer));
      expect(answers).toEqual(new Set(words));
    }
  });
});

describe('homophonePools', () => {
  const pools = homophonePools();

  it('never share a sentence between two levels', () => {
    const all = DIFFICULTIES.flatMap((level) => pools[level].map((item) => item.sentence));
    expect(new Set(all).size).toBe(all.length);
  });

  it.each(DIFFICULTIES)('level %i has enough sentences for a session', (level) => {
    expect(pools[level].length).toBeGreaterThanOrEqual(MIN_SENTENCES_PER_LEVEL);
  });

  it('starts with "a / à" then "et / est"', () => {
    expect(new Set(pools[1].map((item) => item.pair))).toEqual(new Set(['a']));
    expect(new Set(pools[2].map((item) => item.pair))).toEqual(new Set(['et']));
  });
});

describe('homophonesGenerator', () => {
  it('shows the sentence with a blank and offers the two homophones', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = generate(1, seed);
      expect(exercise.caption).toContain('___');
      expect(exercise.instruction).toBe('Complète avec « a » ou « à ».');
      expect(exercise.options.map((option) => option.id).sort()).toEqual(['a', 'à']);
      expect(exercise.subject).toBe(exercise.caption);
    }
  });

  it('reads the completed sentence aloud', () => {
    const exercise = generate(2, 4);
    expect(exercise.speech).toBe(
      `${exercise.instruction} ${exercise.caption?.replace('___', exercise.correctOptionId) ?? ''}`,
    );
    expect(exercise.speech).not.toContain('___');
  });
});
