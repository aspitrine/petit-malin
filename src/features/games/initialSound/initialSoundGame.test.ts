import { describe, expect, it } from 'vitest';

import type { Difficulty } from '@/features/exercises/domain/types';
import { WORDS } from '@/features/words/domain/wordBank';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';

import { initialSoundGenerator } from './initialSoundGame';

const byText = (text: string) =>
  defined(
    WORDS.find((word) => word.text === text),
    text,
  );

describe('initialSoundGenerator', () => {
  it('only one option starts with the requested sound', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = initialSoundGenerator.generate(3, createSeededRandom(seed));
      const shown = defined(exercise.prompt[0]);
      const sound = shown.kind === 'text' ? shown.text.toLowerCase() : '';
      expect(shown.kind).toBe('text');
      const matching = exercise.options.filter((option) => byText(option.id).initialSound === sound);
      expect(matching.map((option) => option.id)).toEqual([exercise.correctOptionId]);
      expect(exercise.instruction).toContain(`« ${sound} »`);
    }
  });

  const cases: readonly (readonly [Difficulty, number])[] = [
    [1, 2],
    [2, 3],
    [3, 4],
  ];
  it.each(cases)('level %i shows %i pictures', (difficulty, count) => {
    expect(initialSoundGenerator.generate(difficulty, createSeededRandom(8)).options).toHaveLength(count);
  });

  it('draws pictures, not written words', () => {
    const exercise = initialSoundGenerator.generate(1, createSeededRandom(8));
    for (const option of exercise.options) {
      expect(option.display).toEqual({ kind: 'picture', picture: byText(option.id).picture });
    }
  });
});
