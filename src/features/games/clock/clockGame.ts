import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import { clock, text } from '@/shared/visual/visual';

/** A time of day on a 12-hour face, in minutes after 12:00 (0 to 719). */
export type Time = number;

const HALF_DAY = 12 * 60;

export const timeOf = (hours: number, minutes: number): Time =>
  ((((hours % 12) * 60 + minutes) % HALF_DAY) + HALF_DAY) % HALF_DAY;

/** Hours from 1 to 12, as read on the clock face. */
export const hoursOf = (time: Time): number => Math.floor(time / 60) || 12;
export const minutesOf = (time: Time): number => time % 60;

/** "3 h", "3 h 05", "11 h 45": the way French school books write the time. */
export function formatTime(time: Time): string {
  const minutes = minutesOf(time);
  return minutes === 0 ? `${hoursOf(time)} h` : `${hoursOf(time)} h ${String(minutes).padStart(2, '0')}`;
}

/** What the narrator says: "3 heures 5". */
export function spokenTime(time: Time): string {
  const hours = hoursOf(time);
  const minutes = minutesOf(time);
  const hourWord = hours === 1 ? 'heure' : 'heures';
  return minutes === 0 ? `${hours} ${hourWord}` : `${hours} ${hourWord} ${minutes}`;
}

const timeOption = (time: Time): ChoiceOption => ({
  id: formatTime(time),
  display: text(formatTime(time)),
  accessibilityLabel: spokenTime(time),
});

interface ClockLevel {
  readonly minutes: (random: RandomSource) => number;
  readonly options: number;
}

/** Full hours, then half past, then quarters, then every 5 minutes (CE1 → CE2). */
export const CLOCK_LEVELS: Record<Exclude<Difficulty, 5>, ClockLevel> = {
  1: { minutes: () => 0, options: 3 },
  2: { minutes: (random) => pick(random, [0, 30, 30]), options: 3 },
  3: { minutes: (random) => pick(random, [15, 45, 15, 45, 30]), options: 4 },
  4: { minutes: (random) => randomInt(random, 1, 11) * 5, options: 4 },
};

/** The mistakes children make when reading a clock, most frequent first. */
export function readingTraps(time: Time): Time[] {
  const hours = hoursOf(time);
  const minutes = minutesOf(time);
  return [
    // The minute hand on "3" read as 3 minutes.
    ...(minutes === 0 ? [] : [timeOf(hours, minutes / 5)]),
    // The hour hand is close to the next hour after half past.
    ...(minutes >= 30 ? [timeOf(hours + 1, minutes)] : []),
    // Hands swapped: the short hand read as minutes.
    ...(minutes % 5 === 0 ? [timeOf(minutes === 0 ? 12 : minutes / 5, (hours % 12) * 5)] : []),
    // "Quarter past" and "quarter to" mixed up.
    ...(minutes === 0 ? [] : [timeOf(hours, 60 - minutes)]),
    timeOf(hours + 1, minutes),
    timeOf(hours - 1, minutes),
    timeOf(hours, minutes + 5),
  ];
}

function readTheClock(level: ClockLevel, random: RandomSource): ChoiceExercise {
  const time = timeOf(randomInt(random, 1, 12), level.minutes(random));
  return {
    kind: 'choice',
    instruction: 'Quelle heure est-il ?',
    prompt: [clock(hoursOf(time), minutesOf(time))],
    options: buildOptions(random, timeOption(time), readingTraps(time).map(timeOption), level.options),
    correctOptionId: formatTime(time),
    subject: formatTime(time),
  };
}

const DURATIONS = [15, 30, 45, 60];

/** Durations: what time will it be in 30 minutes? */
function later(random: RandomSource): ChoiceExercise {
  const start = timeOf(randomInt(random, 1, 12), randomInt(random, 0, 11) * 5);
  const duration = pick(random, DURATIONS);
  const end = timeOf(0, start + duration);
  const traps = [
    // Minutes added without carrying the hour: 3 h 45 + 30 min → "3 h 15".
    timeOf(hoursOf(start), minutesOf(end)),
    timeOf(0, start - duration),
    timeOf(0, end + 5),
    timeOf(0, end - 5),
    timeOf(0, end + 60),
  ];
  return {
    kind: 'choice',
    instruction: `Il est ${spokenTime(start)}. Quelle heure sera-t-il dans ${duration === 60 ? 'une heure' : `${duration} minutes`} ?`,
    prompt: [clock(hoursOf(start), minutesOf(start))],
    caption: `${formatTime(start)} + ${duration === 60 ? '1 h' : `${duration} min`}`,
    options: buildOptions(random, timeOption(end), traps.map(timeOption), 4),
    correctOptionId: formatTime(end),
    subject: `${formatTime(start)} ${duration}`,
  };
}

export const clockGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    return difficulty === 5 ? later(random) : readTheClock(CLOCK_LEVELS[difficulty], random);
  },
};
