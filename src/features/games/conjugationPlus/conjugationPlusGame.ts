import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { AVOIR, elided, PERSONS, PRONOUNS, type Person } from '@/features/grammar/domain/conjugation';
import {
  conjugatePlus,
  IMPERATIVE_PERSONS,
  imperative,
  SIMPLE_PAST_PERSONS,
  TENSE_PLUS_NAMES,
  type TensePlus,
  type VerbPlus,
  VERBS_PLUS,
} from '@/features/grammar/domain/conjugationPlus';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { BLANK, capitalize } from '@/shared/lib/text';
import { text } from '@/shared/visual/visual';

const OPTIONS = 4;
const FUTURE_ENDINGS: Record<Person, string> = { je: 'ai', tu: 'as', il: 'a', nous: 'ons', vous: 'ez', ils: 'ont' };

interface Question {
  readonly tense: TensePlus;
  readonly person: Person;
  readonly answer: string;
  /** Ordered by how tempting they are. */
  readonly traps: readonly string[];
}

const others = (person: Person, form: (other: Person) => string): string[] =>
  PERSONS.filter((other) => other !== person).map(form);

function question(difficulty: Difficulty, verb: VerbPlus, random: RandomSource): Question {
  const future = (person: Person) => `${verb.futureStem}${FUTURE_ENDINGS[person]}`;
  switch (difficulty) {
    case 1: {
      const person = pick(random, PERSONS);
      return {
        tense: 'present',
        person,
        answer: conjugatePlus(verb, 'present', person),
        traps: shuffle(
          random,
          others(person, (other) => conjugatePlus(verb, 'present', other)),
        ),
      };
    }
    case 2: {
      const person = pick(random, SIMPLE_PAST_PERSONS);
      return {
        tense: 'simplePast',
        person,
        answer: conjugatePlus(verb, 'simplePast', person),
        traps: [
          conjugatePlus(verb, 'simplePast', person === 'il' ? 'ils' : 'il'),
          conjugatePlus(verb, 'present', person),
          future(person),
          conjugatePlus(verb, 'conditional', person),
        ],
      };
    }
    case 3: {
      const person = pick(random, PERSONS);
      const tense = pick(random, ['pluperfect', 'futurePerfect'] satisfies TensePlus[]);
      const other = tense === 'pluperfect' ? 'futurePerfect' : 'pluperfect';
      return {
        tense,
        person,
        answer: conjugatePlus(verb, tense, person),
        traps: [
          conjugatePlus(verb, other, person),
          `${AVOIR.present[person]} ${verb.participle}`,
          ...shuffle(
            random,
            others(person, (next) => conjugatePlus(verb, tense, next)),
          ),
        ],
      };
    }
    case 4: {
      const person = pick(random, PERSONS);
      return {
        tense: 'conditional',
        person,
        answer: conjugatePlus(verb, 'conditional', person),
        traps: [
          future(person),
          ...shuffle(
            random,
            others(person, (other) => conjugatePlus(verb, 'conditional', other)),
          ),
        ],
      };
    }
    case 5: {
      const person = pick(random, IMPERATIVE_PERSONS);
      return {
        tense: 'imperative',
        person,
        answer: imperative(verb, person),
        traps: [
          verb.present[person],
          ...IMPERATIVE_PERSONS.filter((other) => other !== person).map((other) => imperative(verb, other)),
          verb.present.tu,
          verb.present.il,
          verb.present.ils,
        ],
      };
    }
  }
}

/** The 2nd and 3rd groups at the present, then the simple past, the compound tenses, the conditional, the imperative. */
export const conjugationPlusGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const verbs = VERBS_PLUS.filter((verb) =>
      difficulty === 1 ? verb.group !== 1 : difficulty === 5 ? verb.hasImperative : true,
    );
    const verb = pick(random, verbs);
    const { tense, person, answer, traps } = question(difficulty, verb, random);
    const sentence =
      tense === 'imperative'
        ? `(${person}) ${BLANK} ${verb.complement} !`
        : (() => {
            const subject = capitalize(elided(pick(random, PRONOUNS[person]), answer));
            return `${subject}${subject.endsWith("'") ? '' : ' '}${BLANK} ${verb.complement}.`;
          })();
    return {
      kind: 'choice',
      instruction: `Conjugue le verbe ${verb.infinitive} ${tense === 'imperative' ? "à l'" : 'au '}${TENSE_PLUS_NAMES[tense]}.`,
      prompt: [text(verb.infinitive)],
      caption: sentence,
      options: buildOptions(random, textOption(answer), traps.map(textOption), OPTIONS),
      correctOptionId: answer,
      subject: sentence,
    };
  },
};
