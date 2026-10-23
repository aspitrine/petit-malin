import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, OrderExercise } from '@/features/exercises/domain/types';
import { REGULAR_VERBS } from '@/features/grammar/domain/conjugation';
import { ADJECTIVES, NOUNS } from '@/features/grammar/domain/lexicon';
import { WORDS } from '@/features/words/domain/wordBank';
import { pick, sample, scramble, type RandomSource } from '@/shared/lib/random';

const ACCENTS: Record<string, string> = {
  à: 'a',
  â: 'a',
  ä: 'a',
  é: 'e',
  è: 'e',
  ê: 'e',
  ë: 'e',
  î: 'i',
  ï: 'i',
  ô: 'o',
  ö: 'o',
  ù: 'u',
  û: 'u',
  ü: 'u',
  ç: 'c',
  œ: 'oe',
};

/** Dictionary key: accents do not count ("école" sorts like "ecole"). */
export const sortKey = (word: string): string =>
  word
    .toLowerCase()
    .split('')
    .map((char) => ACCENTS[char] ?? char)
    .join('');

export const alphabetical = (words: readonly string[]): string[] =>
  [...words].sort((a, b) => (sortKey(a) < sortKey(b) ? -1 : sortKey(a) > sortKey(b) ? 1 : 0));

/** Words children know, from the picture bank and the grammar lexicon; one spelling per dictionary key. */
export const DICTIONARY_WORDS: readonly string[] = [
  ...new Map(
    [
      ...WORDS.map((word) => word.text),
      ...NOUNS.map((noun) => noun.singular),
      ...ADJECTIVES.map((adjective) => adjective.masculine),
      ...REGULAR_VERBS.map((verb) => verb.infinitive),
    ].map((word) => [sortKey(word), word]),
  ).values(),
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const firstLetter = (word: string): string => sortKey(word).charAt(0);

/** Words grouped by first letter, keeping letters with at least `count` words. */
function byFirstLetter(count: number): string[][] {
  const groups = new Map<string, string[]>();
  for (const word of DICTIONARY_WORDS) {
    groups.set(firstLetter(word), [...(groups.get(firstLetter(word)) ?? []), word]);
  }
  return [...groups.values()].filter((group) => group.length >= count);
}

/** `count` words, each starting with a different letter. */
function differentFirstLetters(random: RandomSource, count: number): string[] {
  return sample(random, byFirstLetter(1), count).map((group) => pick(random, group));
}

/** Two words share their first letter: the second letter decides. */
function sharedFirstLetter(random: RandomSource, count: number): string[] {
  const pair = sample(random, pick(random, byFirstLetter(2)), 2);
  const others = byFirstLetter(1).filter((group) => !group.some((word) => pair.includes(word)));
  return [...pair, ...sample(random, others, count - 2).map((group) => pick(random, group))];
}

interface DictionaryLevel {
  readonly draw: (random: RandomSource) => string[];
  readonly instruction: string;
}

const WORDS_INSTRUCTION = "Range les mots dans l'ordre du dictionnaire.";

/** Letters, then words by their first letter, then by the second and third letters (CE1 → CE2). */
export const DICTIONARY_LEVELS: Record<Difficulty, DictionaryLevel> = {
  1: { draw: (random) => sample(random, ALPHABET, 4), instruction: "Range les lettres dans l'ordre de l'alphabet." },
  2: { draw: (random) => differentFirstLetters(random, 3), instruction: WORDS_INSTRUCTION },
  3: { draw: (random) => differentFirstLetters(random, 4), instruction: WORDS_INSTRUCTION },
  4: { draw: (random) => sharedFirstLetter(random, 4), instruction: WORDS_INSTRUCTION },
  5: { draw: (random) => sample(random, pick(random, byFirstLetter(4)), 4), instruction: WORDS_INSTRUCTION },
};

export const dictionaryGenerator: ExerciseGenerator<OrderExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): OrderExercise {
    const level = DICTIONARY_LEVELS[difficulty];
    const solution = alphabetical(level.draw(random));
    return {
      kind: 'order',
      instruction: level.instruction,
      prompt: [],
      solution,
      tiles: scramble(random, solution),
      subject: solution.join(' '),
    };
  },
};
