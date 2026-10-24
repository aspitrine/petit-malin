import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { DEFAULT_SESSION_OPTIONS } from '@/features/session/application/GameSessionService';
import { createSeededRandom } from '@/shared/lib/random';

import { PARTICIPLE_SENTENCES } from './participleSentences';
import { agreements, participlePools, pastParticipleGenerator } from './pastParticipleGame';

const MIN_SENTENCES_PER_LEVEL = DEFAULT_SESSION_OPTIONS.roundsPerSession + 3;

describe('participle sentences', () => {
  it('have one blank and an answer among the agreements of their participle', () => {
    for (const item of PARTICIPLE_SENTENCES) {
      expect(item.sentence.split('___')).toHaveLength(2);
      expect(agreements(item.participle)).toContain(item.answer);
    }
  });

  it('are all different', () => {
    const sentences = PARTICIPLE_SENTENCES.map((item) => item.sentence);
    expect(new Set(sentences).size).toBe(sentences.length);
  });

  it.each(DIFFICULTIES)('level %i has enough sentences for a session', (level) => {
    expect(participlePools()[level].length).toBeGreaterThanOrEqual(MIN_SENTENCES_PER_LEVEL);
  });
});

describe('agreements', () => {
  it('gives four spellings, three when the participle ends with s', () => {
    expect(agreements('allé')).toEqual(['allé', 'allée', 'allés', 'allées']);
    expect(agreements('pris')).toEqual(['pris', 'prise', 'prises']);
  });
});

describe('pastParticipleGenerator', () => {
  it('shows the infinitive and reads the sentence without the answer', () => {
    const exercise = pastParticipleGenerator.generate(2, createSeededRandom(4));
    expect(exercise.instruction).toMatch(/^Écris le participe passé du verbe /);
    expect(exercise.prompt).toHaveLength(1);
    expect(exercise.speech).toContain('…');
    expect(exercise.speech).not.toContain('___');
    expect(exercise.options.map((option) => option.id)).toContain(exercise.correctOptionId);
  });
});
