import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { DEFAULT_SESSION_OPTIONS } from '@/features/session/application/GameSessionService';
import type { Word } from '@/features/words/domain/wordBank';

import { initialSoundPools } from './initialSound/initialSoundGame';
import { readingPools } from './reading/readingGame';
import { spellingPools } from './spelling/spellingGame';
import { syllablePools } from './syllable/syllableGame';

/** Room to pick a fresh word every round, with some left over for the next session. */
const MIN_WORDS_PER_LEVEL = DEFAULT_SESSION_OPTIONS.roundsPerSession + 3;

const GAMES: readonly (readonly [string, Record<Difficulty, Word[]>, (word: Word) => string])[] = [
  ['syllables', syllablePools(), (word) => word.text],
  ['reading', readingPools(), (word) => word.text],
  ['spelling and dictation', spellingPools(), (word) => word.text],
  ['initial sound', initialSoundPools(), (word) => word.initialSound],
];

describe.each(GAMES)('%s word pools', (_, pools, subject) => {
  it('never share a word between two levels', () => {
    const words = DIFFICULTIES.flatMap((level) => pools[level].map((word) => word.text));
    expect(new Set(words).size).toBe(words.length);
  });

  it.each(DIFFICULTIES)('level %i has enough different questions for a session', (level) => {
    expect(new Set(pools[level].map(subject)).size).toBeGreaterThanOrEqual(MIN_WORDS_PER_LEVEL);
  });
});
