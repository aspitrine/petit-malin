import { literals } from '@/shared/lib/collections';
import { pick, type RandomSource } from '@/shared/lib/random';
import { capitalize } from '@/shared/lib/text';

import { conjugate, REGULAR_VERBS, type Tense, type Verb } from './conjugation';
import {
  ADJECTIVES,
  adjectiveForm,
  definiteArticle,
  indefiniteArticle,
  NOUNS,
  nounForm,
  type Gender,
  type GrammaticalNumber,
  type Noun,
} from './lexicon';

export const WORD_CLASSES = literals('nom', 'verbe', 'adjectif', 'déterminant', 'pronom');
export type WordClass = (typeof WORD_CLASSES)[number];

export interface Token {
  readonly text: string;
  readonly wordClass: WordClass;
  /** The same word wrongly agreed ("regardent" for "regarde", "noir" for "noirs"), offered as a trap. */
  readonly trap?: string;
}

export interface SentenceOptions {
  /** One adjective, in the subject or the object. */
  readonly adjectives: boolean;
  readonly pronounSubjects: boolean;
  readonly plurals: boolean;
  readonly tenses: readonly Tense[];
}

/** Verbs taking a direct object, so the sentence reads "subject + verb + noun group". */
const TRANSITIVE_VERBS: readonly Verb[] = REGULAR_VERBS.filter((verb) =>
  ['regarder', 'dessiner', 'porter', 'laver', 'chercher', 'trouver', 'aimer', 'garder'].includes(verb.infinitive),
);

const PRONOUNS: Record<GrammaticalNumber, readonly string[]> = {
  singular: ['il', 'elle'],
  plural: ['ils', 'elles'],
};

const NUMBERS = literals('singular', 'plural');

interface Agreement {
  readonly gender: Gender;
  readonly number: GrammaticalNumber;
}

/**
 * Two noun groups can only be swapped when their determiners, adjectives and the verb agree with both:
 * same gender and number, or both plural ("les chats" / "les poules").
 */
export const interchangeable = (a: Agreement, b: Agreement): boolean =>
  a.number === b.number && (a.gender === b.gender || a.number === 'plural');

function nounGroup(random: RandomSource, noun: Noun, number: GrammaticalNumber, withAdjective: boolean): Token[] {
  const adjective = withAdjective ? pick(random, ADJECTIVES) : undefined;
  // "des petits chats" is written "de petits chats": the definite article avoids the rule.
  const definite = pick(random, [true, false]) || (number === 'plural' && adjective?.beforeNoun === true);
  const determiner: Token = {
    text: definite ? definiteArticle(noun.gender, number) : indefiniteArticle(noun.gender, number),
    wordClass: 'déterminant',
  };
  const nounToken: Token = { text: nounForm(noun, number), wordClass: 'nom' };
  if (adjective === undefined) return [determiner, nounToken];
  const adjectiveToken: Token = {
    text: adjectiveForm(adjective, noun.gender, number),
    wordClass: 'adjectif',
    trap: adjectiveForm(adjective, noun.gender, number === 'plural' ? 'singular' : 'plural'),
  };
  return adjective.beforeNoun ? [determiner, adjectiveToken, nounToken] : [determiner, nounToken, adjectiveToken];
}

/**
 * Builds "Le petit chat regarde une fleur." as classed tokens (the final dot is added when displayed).
 * Subject and object never agree the same way, so only one order of the words is grammatical.
 */
export function buildSentence(random: RandomSource, options: SentenceOptions): Token[] {
  const drawNumber = (): GrammaticalNumber => (options.plurals ? pick(random, NUMBERS) : 'singular');
  const adjectiveInSubject = options.adjectives && pick(random, [true, false]);
  const pronoun = options.pronounSubjects && pick(random, [true, false]);

  const subjectNoun = pick(random, NOUNS);
  const subjectNumber = drawNumber();
  const subject: Token[] = pronoun
    ? [{ text: pick(random, PRONOUNS[subjectNumber]), wordClass: 'pronom' }]
    : nounGroup(random, subjectNoun, subjectNumber, adjectiveInSubject);

  // Two plural groups could always be swapped: the object is then singular.
  const objectNumber: GrammaticalNumber = !pronoun && subjectNumber === 'plural' ? 'singular' : drawNumber();
  const objectNoun = pick(
    random,
    NOUNS.filter(
      (noun) =>
        noun !== subjectNoun &&
        (pronoun ||
          !interchangeable(
            { gender: subjectNoun.gender, number: subjectNumber },
            { gender: noun.gender, number: objectNumber },
          )),
    ),
  );
  const verb = pick(random, TRANSITIVE_VERBS);
  const tense = pick(random, options.tenses);
  const verbToken: Token = {
    text: conjugate(verb, tense, subjectNumber === 'plural' ? 'ils' : 'il'),
    wordClass: 'verbe',
    trap: conjugate(verb, tense, subjectNumber === 'plural' ? 'il' : 'ils'),
  };
  return [
    ...subject,
    verbToken,
    ...nounGroup(random, objectNoun, objectNumber, options.adjectives && !adjectiveInSubject),
  ];
}

export const sentenceText = (tokens: readonly Token[]): string =>
  `${capitalize(tokens.map((token) => token.text).join(' '))}.`;
