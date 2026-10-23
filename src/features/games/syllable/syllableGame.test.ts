import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { endsWithMuteE, WORDS, type Word } from '@/features/words/domain/wordBank';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';

import { createSyllableGenerator, syllableGenerator, syllablePools } from './syllableGame';

const word = (text: string, syllables: string[]): Word => ({
  text,
  picture: 'cat',
  syllables,
  initialSound: text.charAt(0),
});

describe('syllablePools', () => {
  const pools = syllablePools();
  const counts = (level: Difficulty) => new Set(pools[level].map((w) => w.syllables.length));

  it('limits the number of syllables by level', () => {
    expect([...counts(1)].every((count) => count <= 2)).toBe(true);
    expect([...counts(2)].every((count) => count >= 2 && count <= 3)).toBe(true);
    expect([...counts(3)].every((count) => count <= 3)).toBe(true);
    expect([...counts(4)].every((count) => count >= 3)).toBe(true);
    expect(counts(4)).toEqual(new Set([3, 4]));
  });

  it('uses every word without a mute e, never one with it', () => {
    const used = DIFFICULTIES.flatMap((level) => pools[level]);
    expect(used).toHaveLength(WORDS.filter((w) => !endsWithMuteE(w)).length);
    expect(used.some(endsWithMuteE)).toBe(false);
  });
});

describe('syllableGenerator', () => {
  it('expects the number of syllables of the shown word', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = syllableGenerator.generate(3, createSeededRandom(seed));
      const shown = defined(WORDS.find((w) => w.text === exercise.caption));
      expect(exercise.correctOptionId).toBe(String(shown.syllables.length));
      expect(exercise.prompt).toEqual([{ kind: 'picture', picture: shown.picture }]);
    }
  });

  it('keeps options in natural order', () => {
    const exercise = syllableGenerator.generate(1, createSeededRandom(4));
    expect(exercise.options.map((o) => o.id)).toEqual(['1', '2', '3']);
  });

  const answers: readonly (readonly [Difficulty, number])[] = [
    [2, 3],
    [3, 4],
    [4, 4],
    [5, 5],
  ];
  it.each(answers)('offers answers up to the level maximum (level %i: %i)', (difficulty, count) => {
    expect(syllableGenerator.generate(difficulty, createSeededRandom(4)).options).toHaveLength(count);
  });

  it('extends options when a word has more syllables than usual', () => {
    const generator = createSyllableGenerator([word('abcdef', ['a', 'b', 'c', 'd', 'e', 'f'])]);
    expect(generator.generate(5, createSeededRandom(1)).options.map((o) => o.id)).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
    ]);
  });
});
