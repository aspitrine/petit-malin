import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';

/** Minutes since midnight for a time of day; minutes for a duration. */
type Minutes = number;

/** "16 h 05": a time of day, as written in French. */
export const clockTime = (time: Minutes): string => `${Math.floor(time / 60)} h ${String(time % 60).padStart(2, '0')}`;

/** "1 h 35 min", "2 h", "45 min": a duration. */
export function duration(minutes: Minutes): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, '0')} min`;
}

interface Question {
  readonly instruction: string;
  readonly answer: ChoiceOption;
  readonly traps: readonly ChoiceOption[];
}

const timeOption = (time: Minutes) => textOption(clockTime(time));
const durationOption = (minutes: Minutes) => textOption(duration(minutes));
const numberOption = (value: number, unit: string) => textOption(`${value} ${unit}`);

/** "2 h 15 min = … min" → 135, "3 min = … s" → 180. */
function toMinutes(random: RandomSource): Question {
  if (pick(random, [true, false])) {
    const minutes = randomInt(random, 2, 9);
    return {
      instruction: `Combien de secondes y a-t-il dans ${minutes} minutes ?`,
      answer: numberOption(minutes * 60, 's'),
      traps: [minutes * 100, minutes * 10, minutes * 60 + 60].map((value) => numberOption(value, 's')),
    };
  }
  const hours = randomInt(random, 1, 3);
  const minutes = randomInt(random, 1, 11) * 5;
  const answer = hours * 60 + minutes;
  return {
    instruction: `Combien de minutes y a-t-il dans ${duration(answer)} ?`,
    answer: numberOption(answer, 'min'),
    traps: [hours * 100 + minutes, hours + minutes, answer + 60].map((value) => numberOption(value, 'min')),
  };
}

/** "150 min, c'est…" → 2 h 30 min, not 1 h 50 min (as if an hour had 100 minutes). */
function toHours(random: RandomSource): Question {
  const answer = randomInt(random, 20, 47) * 5;
  return {
    instruction: `${answer} minutes, combien d'heures et de minutes est-ce ?`,
    answer: durationOption(answer),
    traps: [
      textOption(`${Math.floor(answer / 100)} h ${String(answer % 100).padStart(2, '0')} min`),
      durationOption(answer - 60),
      durationOption(answer + 60),
      durationOption(answer + 10),
    ],
  };
}

const FILMS = ['Le film', 'Le spectacle', 'Le match', 'Le concert'];

/** "Le film commence à 14 h 35 et dure 1 h 40." → 16 h 15, not 15 h 75 or 15 h 15. */
function endTime(random: RandomSource): Question {
  // The minutes always go past the hour: 35 + 40 = 75.
  const start = randomInt(random, 8, 18) * 60 + randomInt(random, 7, 11) * 5;
  const length = randomInt(random, 1, 2) * 60 + randomInt(random, 6, 11) * 5;
  const end = start + length;
  const noCarry = Math.floor(start / 60) * 60 + Math.floor(length / 60) * 60 + ((start + length) % 60);
  return {
    instruction: `${pick(random, FILMS)} commence à ${clockTime(start)} et dure ${duration(length)}. À quelle heure finit-il ?`,
    answer: timeOption(end),
    traps: [
      textOption(`${Math.floor(start / 60) + Math.floor(length / 60)} h ${(start % 60) + (length % 60)}`),
      timeOption(noCarry),
      timeOption(end + 60),
      timeOption(end - 10),
    ],
  };
}

/** "Départ à 9 h 45, arrivée à 11 h 20." → 1 h 35 min. */
function elapsed(random: RandomSource): Question {
  // The arrival minutes are smaller than the departure ones: the hour must be broken.
  const start = randomInt(random, 7, 15) * 60 + randomInt(random, 7, 11) * 5;
  const length = randomInt(random, 1, 3) * 60 + randomInt(random, 5, 11) * 5;
  const end = start + length;
  const hours = Math.floor(end / 60) - Math.floor(start / 60);
  return {
    instruction: `Le train part à ${clockTime(start)} et arrive à ${clockTime(end)}. Combien de temps dure le voyage ?`,
    answer: durationOption(length),
    traps: [
      // The minutes subtracted the wrong way round: 11 h 20 − 9 h 45 → 2 h 25.
      durationOption(hours * 60 + Math.abs((end % 60) - (start % 60))),
      durationOption(length + 60),
      durationOption(length - 10),
      durationOption(length + 10),
    ],
  };
}

/** "Il arrive à 16 h 10 après 2 h 25 de route. À quelle heure est-il parti ?" → 13 h 45. */
function startTime(random: RandomSource): Question {
  // Fewer minutes at the arrival than in the trip: a borrow is needed.
  const end = randomInt(random, 12, 21) * 60 + randomInt(random, 0, 5) * 5;
  const length = randomInt(random, 1, 3) * 60 + randomInt(random, 6, 11) * 5;
  const start = end - length;
  const noBorrow = (Math.floor(end / 60) - Math.floor(length / 60)) * 60 + Math.abs((end % 60) - (length % 60));
  return {
    instruction: `Léa arrive à ${clockTime(end)} après ${duration(length)} de route. À quelle heure est-elle partie ?`,
    answer: timeOption(start),
    traps: [timeOption(noBorrow), timeOption(start + 60), timeOption(start - 60), timeOption(start + 10)],
  };
}

type Draw = (random: RandomSource) => Question;

/** Converting, then hours and minutes, then end times, elapsed times and start times (CM1 → CM2). */
export const DURATION_LEVELS: Record<Difficulty, { readonly draws: readonly Draw[]; readonly options: number }> = {
  1: { draws: [toMinutes], options: 3 },
  2: { draws: [toHours], options: 3 },
  3: { draws: [endTime], options: 4 },
  4: { draws: [elapsed], options: 4 },
  5: { draws: [startTime], options: 4 },
};

export const durationsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = DURATION_LEVELS[difficulty];
    const question = pick(random, level.draws)(random);
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: [],
      options: buildOptions(random, question.answer, question.traps, level.options),
      correctOptionId: question.answer.id,
      subject: question.instruction,
    };
  },
};
