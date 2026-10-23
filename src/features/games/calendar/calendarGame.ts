import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';

export const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
export const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];
/** February is left out of month lengths: 28 or 29 days. */
const MONTH_LENGTHS: Record<string, number> = {
  janvier: 31,
  mars: 31,
  avril: 30,
  mai: 31,
  juin: 30,
  juillet: 31,
  août: 31,
  septembre: 30,
  octobre: 31,
  novembre: 30,
  décembre: 31,
};
const SEASONS = ['printemps', 'été', 'automne', 'hiver'];
/** Month in which each season starts (around the 21st). */
const SEASON_STARTS: Record<string, string> = {
  printemps: 'mars',
  été: 'juin',
  automne: 'septembre',
  hiver: 'décembre',
};

/** Element `offset` places after `index`, going round the list. */
const around = (items: readonly string[], index: number, offset: number): string =>
  at(items, (((index + offset) % items.length) + items.length) % items.length);

interface Question {
  readonly instruction: string;
  readonly correct: ChoiceOption;
  /** Most instructive first: the other direction, a neighbour… */
  readonly distractors: readonly ChoiceOption[];
}

function nextDay(random: RandomSource): Question {
  const index = randomInt(random, 0, DAYS.length - 1);
  const after = pick(random, [true, false]);
  const offset = after ? 1 : -1;
  return {
    instruction: `Quel jour vient ${after ? 'après' : 'avant'} ${at(DAYS, index)} ?`,
    correct: textOption(around(DAYS, index, offset)),
    distractors: [around(DAYS, index, -offset), around(DAYS, index, 2 * offset), around(DAYS, index, 3)].map(
      textOption,
    ),
  };
}

const RELATIVE_DAYS = [
  { word: 'hier', offset: -1 },
  { word: 'demain', offset: 1 },
  { word: 'avant-hier', offset: -2 },
  { word: 'après-demain', offset: 2 },
];

function relativeDay(random: RandomSource): Question {
  const index = randomInt(random, 0, DAYS.length - 1);
  const relative = pick(random, RELATIVE_DAYS);
  const verb = relative.offset < 0 ? 'étions-nous' : 'serons-nous';
  return {
    instruction: `Aujourd'hui, nous sommes ${at(DAYS, index)}. Quel jour ${verb} ${relative.word} ?`,
    correct: textOption(around(DAYS, index, relative.offset)),
    distractors: [-relative.offset, relative.offset + Math.sign(relative.offset), 0]
      .map((offset) => around(DAYS, index, offset))
      .map(textOption),
  };
}

function months(random: RandomSource): Question {
  const index = randomInt(random, 0, MONTHS.length - 1);
  if (pick(random, [true, false])) {
    return {
      instruction: `Quel mois vient après ${at(MONTHS, index)} ?`,
      correct: textOption(around(MONTHS, index, 1)),
      distractors: [-1, 2, 6].map((offset) => around(MONTHS, index, offset)).map(textOption),
    };
  }
  return {
    instruction: `Quel est le ${index === 0 ? '1er' : `${index + 1}e`} mois de l'année ?`,
    correct: textOption(at(MONTHS, index)),
    distractors: [1, -1, 2].map((offset) => around(MONTHS, index, offset)).map(textOption),
  };
}

function seasons(random: RandomSource): Question {
  const index = randomInt(random, 0, SEASONS.length - 1);
  const season = at(SEASONS, index);
  if (pick(random, [true, false])) {
    return {
      instruction: `Quelle saison commence en ${SEASON_STARTS[season] ?? ''} ?`,
      correct: textOption(season),
      distractors: [1, -1, 2].map((offset) => around(SEASONS, index, offset)).map(textOption),
    };
  }
  return {
    instruction: `Quelle saison vient après ${index === 0 ? 'le ' : "l'"}${season} ?`,
    correct: textOption(around(SEASONS, index, 1)),
    distractors: [-1, 2].map((offset) => around(SEASONS, index, offset)).map(textOption),
  };
}

const DURATIONS = [
  { question: 'Combien y a-t-il de jours dans une semaine ?', answer: 7, traps: [5, 10, 12] },
  { question: 'Combien y a-t-il de mois dans une année ?', answer: 12, traps: [10, 7, 4] },
  { question: 'Combien y a-t-il de saisons dans une année ?', answer: 4, traps: [3, 12, 2] },
  { question: 'Combien y a-t-il de jours dans deux semaines ?', answer: 14, traps: [7, 12, 20] },
  { question: "Combien y a-t-il d'heures dans une journée ?", answer: 24, traps: [12, 60, 10] },
];

function durations(random: RandomSource): Question {
  if (pick(random, [true, false])) {
    const item = pick(random, DURATIONS);
    return {
      instruction: item.question,
      correct: numberOption(item.answer),
      distractors: item.traps.map(numberOption),
    };
  }
  const month = pick(random, Object.keys(MONTH_LENGTHS));
  const days = MONTH_LENGTHS[month] ?? 30;
  return {
    instruction: `Combien y a-t-il de jours en ${month} ?`,
    correct: numberOption(days),
    distractors: [days === 31 ? 30 : 31, 28, 7].map(numberOption),
  };
}

/** Days, then yesterday / tomorrow, then months, then seasons, then durations (CE1). */
export const CALENDAR_LEVELS: Record<
  Difficulty,
  { readonly draw: (random: RandomSource) => Question; readonly options: number }
> = {
  1: { draw: nextDay, options: 3 },
  2: { draw: relativeDay, options: 3 },
  3: { draw: months, options: 4 },
  4: { draw: seasons, options: 3 },
  5: { draw: durations, options: 4 },
};

export const calendarGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = CALENDAR_LEVELS[difficulty];
    const question = level.draw(random);
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: [],
      options: buildOptions(random, question.correct, question.distractors, level.options),
      correctOptionId: question.correct.id,
      subject: question.instruction,
    };
  },
};
