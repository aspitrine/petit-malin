import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type ChoiceExercise, type Difficulty } from '@/features/exercises/domain/types';
import { DEFAULT_SESSION_OPTIONS } from '@/features/session/application/GameSessionService';
import { WORDS, type Word } from '@/features/words/domain/wordBank';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';

import {
  createSyllableReadingGenerator,
  SYLLABLE_READING_LEVELS,
  syllableDistractors,
  syllableReadingGenerator,
  toGraphemes,
  wordsForFirstSyllable,
} from './syllableReadingGame';

const exercises = (level: Difficulty, count = 40): ChoiceExercise[] =>
  Array.from({ length: count }, (_, seed) => syllableReadingGenerator.generate(level, createSeededRandom(seed + 1)));

describe('toGraphemes', () => {
  it('keeps complex sounds together and colours them by sound', () => {
    expect(toGraphemes('chou')).toEqual([
      { text: 'ch', role: 'consonant' },
      { text: 'ou', role: 'vowel' },
    ]);
    expect(toGraphemes('tra').map((g) => g.text)).toEqual(['t', 'r', 'a']);
    expect(toGraphemes('par').map((g) => g.role)).toEqual(['consonant', 'vowel', 'consonant']);
    expect(toGraphemes('é')).toEqual([{ text: 'é', role: 'vowel' }]);
  });
});

describe('syllable reading levels', () => {
  it('never share a syllable between two levels', () => {
    const all = DIFFICULTIES.flatMap((level) => SYLLABLE_READING_LEVELS[level].syllables);
    expect(new Set(all).size).toBe(all.length);
  });

  it.each(DIFFICULTIES)('level %i has plenty of syllables for a session', (level) => {
    expect(SYLLABLE_READING_LEVELS[level].syllables.length).toBeGreaterThan(
      DEFAULT_SESSION_OPTIONS.roundsPerSession * 3,
    );
  });

  it('starts with consonants that can be held, then stop consonants', () => {
    const consonants = (level: Difficulty) =>
      new Set(SYLLABLE_READING_LEVELS[level].syllables.map((syllable) => syllable.charAt(0)));
    expect(consonants(1)).toEqual(new Set(['l', 'm', 'r', 's', 'f', 'v', 'n']));
    expect([...consonants(2)].some((c) => ['p', 't', 'b', 'd'].includes(c))).toBe(true);
  });
});

describe('syllableDistractors', () => {
  it('offers the reversed syllable and a look-alike consonant first', () => {
    const distractors = syllableDistractors(createSeededRandom(1), 'ba', ['ma', 'la']);
    expect(distractors.slice(0, 3)).toEqual(['ab', 'da', 'pa']);
    expect(distractors).not.toContain('ba');
  });

  it('changes the vowel of longer syllables', () => {
    const distractors = syllableDistractors(createSeededRandom(1), 'chou', []);
    expect(distractors[0]).toBe('sou');
    expect(distractors.some((text) => text.startsWith('ch') && text !== 'chou')).toBe(true);
  });
});

describe('syllableReadingGenerator', () => {
  it('blends letters at level 1: the prompt shows each sound apart', () => {
    for (const exercise of exercises(1, 10)) {
      expect(exercise.prompt).toEqual([
        { kind: 'graphemes', graphemes: [{ text: exercise.correctOptionId.charAt(0), role: 'consonant' }] },
        { kind: 'symbol', symbol: 'plus' },
        { kind: 'graphemes', graphemes: [{ text: exercise.correctOptionId.charAt(1), role: 'vowel' }] },
      ]);
      expect(exercise.options).toHaveLength(3);
      expect(exercise.subject).toBe(exercise.correctOptionId);
    }
  });

  it('lets the child listen at level 2 without showing the answer', () => {
    const listening = exercises(2).filter((exercise) => exercise.prompt.length === 0);
    expect(listening.length).toBeGreaterThan(0);
    for (const exercise of listening) {
      expect(exercise.speech).toContain(exercise.correctOptionId);
      expect(exercise.instruction).toBe('Écoute bien : quelle syllabe entends-tu ?');
    }
  });

  it.each<readonly [Difficulty, number]>([
    [3, 4],
    [4, 4],
    [5, 4],
  ])('offers more options at level %i (%i)', (level, count) => {
    expect(exercises(level, 5).every((exercise) => exercise.options.length === count)).toBe(true);
  });

  it('asks for the first syllable of a pictured word at level 5', () => {
    const words = exercises(5).filter((exercise) => exercise.prompt[0]?.kind === 'picture');
    expect(words.length).toBeGreaterThan(0);
    for (const exercise of words) {
      const word = defined(WORDS.find((candidate) => candidate.text === exercise.subject));
      expect(exercise.correctOptionId).toBe(word.syllables[0]);
      expect(exercise.speech).toContain(word.text);
    }
  });

  it('skips the word format when no word fits', () => {
    const monosyllables: Word[] = [{ text: 'chat', picture: 'cat', syllables: ['chat'], initialSound: 'ch' }];
    const generator = createSyllableReadingGenerator(monosyllables);
    for (let seed = 1; seed <= 20; seed++) {
      expect(generator.generate(5, createSeededRandom(seed)).prompt[0]?.kind).not.toBe('picture');
    }
  });
});

describe('wordsForFirstSyllable', () => {
  it('keeps words starting with a short regular syllable', () => {
    const texts = wordsForFirstSyllable().map((word) => word.text);
    expect(texts).toContain('lapin');
    expect(texts).not.toContain('chat');
    expect(texts).not.toContain('hibou');
    expect(texts).not.toContain('éléphant');
  });
});
