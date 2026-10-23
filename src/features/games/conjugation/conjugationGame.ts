import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import {
  conjugate,
  elided,
  IRREGULAR_VERBS,
  PERSONS,
  PRONOUNS,
  REGULAR_VERBS,
  TENSE_NAMES,
  TENSES,
  type Tense,
  type Verb,
} from '@/features/grammar/domain/conjugation';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { BLANK, capitalize } from '@/shared/lib/text';
import { text } from '@/shared/visual/visual';

interface ConjugationLevel {
  readonly tense: Tense;
  readonly verbs: readonly Verb[];
  readonly options: number;
}

const isOneOf =
  (...infinitives: string[]) =>
  (verb: Verb): boolean =>
    infinitives.includes(verb.infinitive);

/** CE1 then CE2 progression: "être" and "avoir" first, then the 1st group, then the other tenses. */
export const CONJUGATION_LEVELS: Record<Difficulty, ConjugationLevel> = {
  1: { tense: 'present', verbs: IRREGULAR_VERBS.filter(isOneOf('être', 'avoir')), options: 3 },
  2: {
    tense: 'present',
    verbs: [...REGULAR_VERBS, ...IRREGULAR_VERBS.filter(isOneOf('aller', 'faire'))],
    options: 3,
  },
  3: { tense: 'future', verbs: [...REGULAR_VERBS, ...IRREGULAR_VERBS], options: 4 },
  4: { tense: 'imperfect', verbs: [...REGULAR_VERBS, ...IRREGULAR_VERBS], options: 4 },
  /** "aller" builds its compound past with "être" and agrees with the subject: kept for later. */
  5: {
    tense: 'compoundPast',
    verbs: [...REGULAR_VERBS, ...IRREGULAR_VERBS.filter((verb) => !isOneOf('aller')(verb))],
    options: 4,
  },
};

/** From level 3, the same person in another tense is the first trap ("chantera" / "chante"). */
const OTHER_TENSES_FROM: Difficulty = 3;

export const conjugationGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = CONJUGATION_LEVELS[difficulty];
    const verb = pick(random, level.verbs);
    const person = pick(random, PERSONS);
    const pronoun = pick(random, PRONOUNS[person]);
    const answer = conjugate(verb, level.tense, person);

    const otherTenses =
      difficulty >= OTHER_TENSES_FROM
        ? TENSES.filter((tense) => tense !== level.tense).map((tense) => conjugate(verb, tense, person))
        : [];
    const otherPersons = PERSONS.filter((other) => other !== person).map((other) =>
      conjugate(verb, level.tense, other),
    );
    const subject = capitalize(elided(pronoun, answer));
    const sentence = `${subject}${subject.endsWith("'") ? '' : ' '}${BLANK} ${verb.complement}.`;

    return {
      kind: 'choice',
      instruction: `Conjugue le verbe ${verb.infinitive} au ${TENSE_NAMES[level.tense]}.`,
      prompt: [text(verb.infinitive)],
      caption: sentence,
      options: buildOptions(
        random,
        textOption(answer),
        [...shuffle(random, otherTenses).slice(0, 1), ...shuffle(random, otherPersons)].map(textOption),
        level.options,
      ),
      correctOptionId: answer,
      subject: sentence,
    };
  },
};
