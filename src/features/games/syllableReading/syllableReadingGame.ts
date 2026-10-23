import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { WORDS, type Word } from '@/features/words/domain/wordBank';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { graphemes, picture, symbol, type Grapheme, type Visual } from '@/shared/visual/visual';

/*
 * Learning to read syllables, following the French guidance for early reading (explicit,
 * combinatory teaching of the alphabetic code):
 * - blend: the letters of a syllable are shown apart ("m + a") and the child finds the syllable they make;
 * - listen: the narrator says a syllable and the child finds how it is written;
 * - word: a picture is named and the child finds the syllable the word starts with.
 * Progression: consonants that can be held ("mmm", "sss") before stop consonants, open syllables
 * (consonant + vowel) before reversed and closed ones, then complex sounds (ou, on, an, oi) and clusters (tr, pl).
 */

export type SyllableFormat = 'blend' | 'listen' | 'word';

const SIMPLE_VOWELS = ['a', 'i', 'o', 'u'];
const CONTINUOUS = ['l', 'm', 'r', 's', 'f', 'v', 'n'];
const STOPS = ['p', 't', 'b', 'd'];
const COMPLEX_VOWELS = ['ou', 'on', 'an', 'oi'];
const CLUSTERS = ['bl', 'br', 'cl', 'cr', 'fl', 'fr', 'gr', 'pl', 'pr', 'tr'];

const combine = (...parts: readonly (readonly string[])[]): string[] =>
  parts.reduce<string[]>((acc, part) => acc.flatMap((prefix) => part.map((piece) => prefix + piece)), ['']);

interface SyllableLevel {
  /** Syllables asked at this level; no syllable belongs to two levels. */
  readonly syllables: readonly string[];
  readonly formats: readonly SyllableFormat[];
  readonly options: number;
}

export const SYLLABLE_READING_LEVELS: Record<Difficulty, SyllableLevel> = {
  1: { syllables: combine(CONTINUOUS, SIMPLE_VOWELS), formats: ['blend'], options: 3 },
  2: {
    syllables: [...combine(STOPS, [...SIMPLE_VOWELS, 'é']), ...combine(CONTINUOUS, ['é'])],
    formats: ['blend', 'listen'],
    options: 3,
  },
  // Reversed (al) and closed (par) syllables are only read: spoken alone they are hard to tell apart.
  3: {
    syllables: [
      ...combine(SIMPLE_VOWELS, ['l', 'r']),
      ...combine(['p', 't', 'm', 'v', 'f', 'b'], ['a', 'o', 'i'], ['l', 'r']),
    ],
    formats: ['blend'],
    options: 4,
  },
  4: {
    syllables: combine(['ch', 'l', 'm', 'p', 't', 'b', 's', 'v'], COMPLEX_VOWELS),
    formats: ['blend', 'listen'],
    options: 4,
  },
  5: { syllables: combine(CLUSTERS, ['a', 'i', 'o', 'ou']), formats: ['blend', 'listen', 'word'], options: 4 },
};

const VOWEL_GROUPS = ['eau', 'ou', 'on', 'an', 'oi', 'ai', 'au', 'in', 'en', 'eu', 'ei'];
const CONSONANT_GROUPS = ['ch', 'ph', 'gn', 'qu'];
const VOWEL_LETTERS = new Set('aeiouyéèêëàâîïôûù'.split(''));

/** Splits a syllable into graphemes: "chou" → ch + ou, "tra" → t + r + a. */
export function toGraphemes(syllable: string): Grapheme[] {
  const result: Grapheme[] = [];
  for (let index = 0; index < syllable.length;) {
    const rest = syllable.slice(index);
    const vowelGroup = VOWEL_GROUPS.find((group) => rest.startsWith(group));
    const consonantGroup = CONSONANT_GROUPS.find((group) => rest.startsWith(group));
    const letter = rest.charAt(0);
    const text = vowelGroup ?? consonantGroup ?? letter;
    result.push({ text, role: vowelGroup !== undefined || VOWEL_LETTERS.has(letter) ? 'vowel' : 'consonant' });
    index += text.length;
  }
  return result;
}

const syllableOption = (syllable: string): ChoiceOption => ({
  id: syllable,
  display: graphemes(toGraphemes(syllable)),
  accessibilityLabel: syllable,
});

const CONFUSABLE: Readonly<Record<string, readonly string[]>> = {
  b: ['d', 'p'],
  d: ['b', 't'],
  p: ['b', 't'],
  t: ['d', 'f'],
  m: ['n'],
  n: ['m'],
  f: ['v'],
  v: ['f'],
  l: ['r'],
  r: ['l'],
  s: ['ch', 'z'],
  ch: ['s', 'j'],
};

/**
 * Wrong answers that teach something, most useful first: the syllable read backwards ("pa" / "ap"),
 * a look-alike or sound-alike consonant ("ba" / "da"), then another vowel or another consonant.
 */
export function syllableDistractors(random: RandomSource, syllable: string, pool: readonly string[]): string[] {
  const parts = toGraphemes(syllable);
  const vowelIndex = parts.findIndex((part) => part.role === 'vowel');
  const first = parts[0]?.text ?? '';
  const replace = (index: number, text: string) => parts.map((part, i) => (i === index ? text : part.text)).join('');
  // Reading backwards is the classic mistake on two-letter syllables ("pa" read "ap").
  const reversed = syllable.length === 2 ? [syllable.charAt(1) + syllable.charAt(0)] : [];
  const lookAlikes = (CONFUSABLE[first] ?? []).map((consonant) => replace(0, consonant));
  const otherVowels = shuffle(random, [...SIMPLE_VOWELS, ...COMPLEX_VOWELS, 'é']).map((vowel) =>
    replace(vowelIndex, vowel),
  );
  const neighbours = shuffle(random, pool);
  return [...reversed, ...lookAlikes, ...otherVowels.slice(0, 2), ...neighbours].filter((text) => text !== syllable);
}

/** Words whose first syllable is a short, regular one: good for "which syllable does it start with?". */
export function wordsForFirstSyllable(words: readonly Word[] = WORDS): Word[] {
  return words.filter((word) => {
    const first = word.syllables[0] ?? '';
    return first.length >= 2 && first.length <= 3 && !first.startsWith('h') && first !== word.text;
  });
}

function blendPrompt(syllable: string): Visual[] {
  return toGraphemes(syllable).flatMap((part, index) =>
    index > 0 ? [symbol('plus'), graphemes([part])] : [graphemes([part])],
  );
}

export function createSyllableReadingGenerator(words: readonly Word[] = WORDS): ExerciseGenerator<ChoiceExercise> {
  const pictured = wordsForFirstSyllable(words);
  return {
    generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
      const level = SYLLABLE_READING_LEVELS[difficulty];
      const format = pick(random, pictured.length > 0 ? level.formats : level.formats.filter((f) => f !== 'word'));

      if (format === 'word') {
        const word = pick(random, pictured);
        const first = word.syllables[0] ?? '';
        const others = pictured.map((other) => other.syllables[0] ?? '');
        return {
          kind: 'choice',
          instruction: 'Par quelle syllabe commence ce mot ?',
          speech: `Par quelle syllabe commence le mot : ${word.text} ?`,
          prompt: [picture(word.picture)],
          options: buildOptions(
            random,
            syllableOption(first),
            syllableDistractors(random, first, others).map(syllableOption),
            level.options,
          ),
          correctOptionId: first,
          subject: word.text,
        };
      }

      const syllable = pick(random, level.syllables);
      const options = buildOptions(
        random,
        syllableOption(syllable),
        syllableDistractors(random, syllable, level.syllables).map(syllableOption),
        level.options,
      );
      const listen = format === 'listen';
      return {
        kind: 'choice',
        instruction: listen
          ? 'Écoute bien : quelle syllabe entends-tu ?'
          : 'Assemble les sons : quelle syllabe lis-tu ?',
        ...(listen ? { speech: `Écoute bien : ${syllable}. Je répète : ${syllable}.` } : {}),
        prompt: listen ? [] : blendPrompt(syllable),
        options,
        correctOptionId: syllable,
        subject: syllable,
      };
    },
  };
}

export const syllableReadingGenerator = createSyllableReadingGenerator();
