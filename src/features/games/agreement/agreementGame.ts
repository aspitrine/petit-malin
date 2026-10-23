import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { conjugate, ETRE, AVOIR, REGULAR_VERBS, type Person, type Verb } from '@/features/grammar/domain/conjugation';
import {
  ADJECTIVES,
  adjectiveForm,
  adjectiveForms,
  definiteArticle,
  indefiniteArticle,
  NOUNS,
  nounForm,
  type GrammaticalNumber,
} from '@/features/grammar/domain/lexicon';
import { literals } from '@/shared/lib/collections';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { BLANK, capitalize } from '@/shared/lib/text';

export const AGREEMENT_KINDS = literals('nounNumber', 'trickyPlural', 'adjectiveGender', 'nounGroup', 'subjectVerb');
export type AgreementKind = (typeof AGREEMENT_KINDS)[number];

/** One notion per level, in the order of the CE1 / CE2 programme. */
export const AGREEMENT_LEVELS: Record<Difficulty, { readonly kind: AgreementKind; readonly options: number }> = {
  1: { kind: 'nounNumber', options: 2 },
  2: { kind: 'trickyPlural', options: 3 },
  3: { kind: 'adjectiveGender', options: 2 },
  4: { kind: 'nounGroup', options: 3 },
  5: { kind: 'subjectVerb', options: 3 },
};

interface Question {
  readonly instruction: string;
  readonly sentence: string;
  readonly answer: string;
  /** Wrong forms, the most instructive first. */
  readonly traps: readonly string[];
}

const SINGULAR_WORDS = literals('un', 'le');
const PLURAL_WORDS = literals('des', 'les', 'deux', 'trois', 'quatre', 'cinq');

const sentence = (words: readonly string[]): string => `Je vois ${words.join(' ')}.`;

function nounNumber(random: RandomSource): Question {
  const noun = pick(
    random,
    NOUNS.filter((word) => word.plural === `${word.singular}s`),
  );
  const number: GrammaticalNumber = pick(random, literals('singular', 'plural'));
  const determiner =
    number === 'singular'
      ? pick(random, SINGULAR_WORDS) === 'un'
        ? indefiniteArticle(noun.gender, number)
        : definiteArticle(noun.gender, number)
      : pick(random, PLURAL_WORDS);
  const answer = nounForm(noun, number);
  return {
    instruction: 'Choisis le nom bien accordé.',
    sentence: sentence([determiner, BLANK]),
    answer,
    traps: [nounForm(noun, number === 'singular' ? 'plural' : 'singular')],
  };
}

interface TrickyPlural {
  readonly singular: string;
  readonly plural: string;
  /** The plural a child would write by applying the wrong rule. */
  readonly wrong: string;
}

const tricky = (singular: string, plural: string, wrong: string): TrickyPlural => ({ singular, plural, wrong });

/** Plurals in "-x" and their exceptions in "-s" (CE1: -eau, -eu, -ou ; CE2: -al). */
export const TRICKY_PLURALS: readonly TrickyPlural[] = [
  tricky('gâteau', 'gâteaux', 'gâteaus'),
  tricky('bateau', 'bateaux', 'bateaus'),
  tricky('chapeau', 'chapeaux', 'chapeaus'),
  tricky('oiseau', 'oiseaux', 'oiseaus'),
  tricky('cadeau', 'cadeaux', 'cadeaus'),
  tricky('château', 'châteaux', 'châteaus'),
  tricky('cheveu', 'cheveux', 'cheveus'),
  tricky('jeu', 'jeux', 'jeus'),
  tricky('feu', 'feux', 'feus'),
  tricky('pneu', 'pneus', 'pneux'),
  tricky('bijou', 'bijoux', 'bijous'),
  tricky('caillou', 'cailloux', 'caillous'),
  tricky('genou', 'genoux', 'genous'),
  tricky('hibou', 'hiboux', 'hibous'),
  tricky('chou', 'choux', 'chous'),
  tricky('clou', 'clous', 'cloux'),
  tricky('trou', 'trous', 'troux'),
  tricky('kangourou', 'kangourous', 'kangouroux'),
  tricky('cheval', 'chevaux', 'chevals'),
  tricky('journal', 'journaux', 'journals'),
  tricky('animal', 'animaux', 'animals'),
  tricky('bal', 'bals', 'baux'),
];

function trickyPlural(random: RandomSource): Question {
  const word = pick(random, TRICKY_PLURALS);
  return {
    instruction: 'Choisis le nom bien écrit au pluriel.',
    sentence: sentence([pick(random, PLURAL_WORDS), BLANK]),
    answer: word.plural,
    traps: [word.wrong, word.singular],
  };
}

function nounGroup(random: RandomSource, number: GrammaticalNumber): Question {
  const noun = pick(random, NOUNS);
  const adjective = pick(random, ADJECTIVES);
  // "des petites fleurs" is written "de petites fleurs": the definite article avoids the rule.
  const determiner =
    number === 'plural' && adjective.beforeNoun
      ? definiteArticle(noun.gender, number)
      : pick(random, [indefiniteArticle(noun.gender, number), definiteArticle(noun.gender, number)]);
  const nounText = nounForm(noun, number);
  const answer = adjectiveForm(adjective, noun.gender, number);
  const words = adjective.beforeNoun ? [determiner, BLANK, nounText] : [determiner, nounText, BLANK];
  return {
    instruction: "Choisis l'adjectif bien accordé.",
    sentence: sentence(words),
    answer,
    traps: [
      adjectiveForm(adjective, noun.gender === 'masculine' ? 'feminine' : 'masculine', number),
      adjectiveForm(adjective, noun.gender, number === 'singular' ? 'plural' : 'singular'),
      ...shuffle(random, adjectiveForms(adjective)),
    ],
  };
}

const adjectiveGender = (random: RandomSource): Question => nounGroup(random, 'singular');

interface SentenceSubject {
  readonly text: string;
  readonly person: Person;
}

const SUBJECTS: readonly SentenceSubject[] = [
  { text: 'le chat', person: 'il' },
  { text: 'mon frère', person: 'il' },
  { text: 'la maîtresse', person: 'il' },
  { text: 'Léa', person: 'il' },
  { text: 'les enfants', person: 'ils' },
  { text: 'mes cousins', person: 'ils' },
  { text: 'les filles', person: 'ils' },
  { text: 'Tom et Léa', person: 'ils' },
  { text: 'tu', person: 'tu' },
  { text: 'nous', person: 'nous' },
  { text: 'vous', person: 'vous' },
];

const AGREEMENT_VERBS: readonly Verb[] = [
  ...REGULAR_VERBS,
  { infinitive: 'être', complement: 'dans la cour', irregular: ETRE },
  { infinitive: 'avoir', complement: 'un ballon', irregular: AVOIR },
];

/** The singular / plural confusion first ("il chante" / "ils chantent"), then the other persons. */
const TRAP_PERSONS: Record<Person, readonly Person[]> = {
  je: ['tu', 'il', 'ils'],
  tu: ['il', 'je', 'vous'],
  il: ['ils', 'tu', 'nous'],
  nous: ['vous', 'il', 'ils'],
  vous: ['nous', 'ils', 'tu'],
  ils: ['il', 'nous', 'vous'],
};

function subjectVerb(random: RandomSource): Question {
  const subject = pick(random, SUBJECTS);
  const verb = pick(random, AGREEMENT_VERBS);
  return {
    instruction: 'Choisis le verbe bien accordé avec le sujet.',
    sentence: `${capitalize(subject.text)} ${BLANK} ${verb.complement}.`,
    answer: conjugate(verb, 'present', subject.person),
    traps: TRAP_PERSONS[subject.person].map((person) => conjugate(verb, 'present', person)),
  };
}

const QUESTIONS: Record<AgreementKind, (random: RandomSource) => Question> = {
  nounNumber,
  trickyPlural: trickyPlural,
  adjectiveGender,
  nounGroup: (random) => nounGroup(random, pick(random, literals('singular', 'plural'))),
  subjectVerb,
};

export const agreementGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = AGREEMENT_LEVELS[difficulty];
    const question = QUESTIONS[level.kind](random);

    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: [],
      caption: question.sentence,
      options: buildOptions(random, textOption(question.answer), question.traps.map(textOption), level.options),
      correctOptionId: question.answer,
      subject: question.sentence,
    };
  },
};
