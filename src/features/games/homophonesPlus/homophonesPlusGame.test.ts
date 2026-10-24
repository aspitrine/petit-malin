import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { wordChoicePools } from '@/features/exercises/domain/wordChoice';
import { DEFAULT_SESSION_OPTIONS } from '@/features/session/application/GameSessionService';
import { createSeededRandom } from '@/shared/lib/random';

import { homophonesPlusGenerator } from './homophonesPlusGame';
import { HOMOPHONE_PLUS_SENTENCES } from './homophonesPlusSentences';

const MIN_SENTENCES_PER_LEVEL = DEFAULT_SESSION_OPTIONS.roundsPerSession + 3;

describe('homophone+ sentences', () => {
  it('have one blank, never at the start, and an answer among their choices', () => {
    for (const item of HOMOPHONE_PLUS_SENTENCES) {
      expect(item.caption.split('___')).toHaveLength(2);
      expect(item.caption.startsWith('___')).toBe(false);
      expect(item.choices).toContain(item.answer);
    }
  });

  it('are all different', () => {
    const sentences = HOMOPHONE_PLUS_SENTENCES.map((item) => item.caption);
    expect(new Set(sentences).size).toBe(sentences.length);
  });

  it.each(DIFFICULTIES)('level %i has enough sentences for a session', (level) => {
    expect(wordChoicePools(HOMOPHONE_PLUS_SENTENCES)[level].length).toBeGreaterThanOrEqual(MIN_SENTENCES_PER_LEVEL);
  });
});

describe('homophonesPlusGenerator', () => {
  it('starts with "ce / se" and reads the completed sentence', () => {
    const exercise = homophonesPlusGenerator.generate(1, createSeededRandom(2));
    expect(exercise.instruction).toBe('Complète avec « ce » ou « se ».');
    expect(exercise.options.map((option) => option.id).sort()).toEqual(['ce', 'se']);
    expect(exercise.speech).toBe(
      `${exercise.instruction} ${exercise.caption?.replace('___', exercise.correctOptionId) ?? ''}`,
    );
  });

  it('ends with verbs in -er or -é', () => {
    const exercise = homophonesPlusGenerator.generate(5, createSeededRandom(7));
    expect(exercise.options).toHaveLength(3);
    expect(exercise.correctOptionId).toMatch(/(er|é)$/);
  });
});
