import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { PICTURES } from '@/shared/visual/visual';

import { ENGLISH_THEMES, englishGenerator } from './englishGame';

const generate = (level: Difficulty, seed: number) => englishGenerator.generate(level, createSeededRandom(seed));

describe('englishGenerator', () => {
  it('has enough words in every theme, all different', () => {
    const words = ENGLISH_THEMES.flat().map(([, english]) => english);
    expect(new Set(words).size).toBe(words.length);
    for (const theme of ENGLISH_THEMES) expect(theme.length).toBeGreaterThanOrEqual(8);
    for (const [id] of ENGLISH_THEMES.flat()) expect(PICTURES).toContain(id);
  });

  it.each(DIFFICULTIES)('level %i offers four answers, the right one among them', (level) => {
    const exercise = generate(level, 3);
    expect(exercise.options).toHaveLength(4);
    expect(exercise.options.map((option) => option.id)).toContain(exercise.correctOptionId);
  });

  it('shows a picture, then the English word at the last level', () => {
    const first = generate(1, 2);
    expect(first.prompt[0]).toEqual({ kind: 'picture', picture: first.correctOptionId });
    const last = generate(5, 2);
    expect(last.caption).toBe(last.correctOptionId);
    expect(last.options.every((option) => option.display.kind === 'picture')).toBe(true);
  });
});
