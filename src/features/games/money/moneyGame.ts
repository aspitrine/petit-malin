import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import { money, text } from '@/shared/visual/visual';

/** "7 €", "80 c", "3 € 50": the way CE1 / CE2 books write amounts. */
export function formatAmount(cents: number): string {
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  if (euros === 0) return `${rest} c`;
  return rest === 0 ? `${euros} €` : `${euros} € ${String(rest).padStart(2, '0')}`;
}

/** "3 euros 50", "80 centimes". */
export function spokenAmount(cents: number): string {
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  if (euros === 0) return `${rest} centimes`;
  const euroWords = `${euros} ${euros === 1 ? 'euro' : 'euros'}`;
  return rest === 0 ? euroWords : `${euroWords} ${rest}`;
}

const amountOption = (cents: number): ChoiceOption => ({
  id: String(cents),
  display: text(formatAmount(cents)),
  accessibilityLabel: spokenAmount(cents),
});

interface Purse {
  /** Coins and notes that may be drawn, in cents. */
  readonly values: readonly number[];
  readonly pieces: { readonly min: number; readonly max: number };
}

/** Euros first, then notes, then cents, then both (CE1 → CE2). */
export const PURSES: Record<Exclude<Difficulty, 5>, Purse> = {
  1: { values: [100, 200, 500], pieces: { min: 2, max: 4 } },
  2: { values: [100, 200, 500, 1000, 2000], pieces: { min: 3, max: 5 } },
  3: { values: [5, 10, 20, 50], pieces: { min: 3, max: 5 } },
  4: { values: [10, 20, 50, 100, 200], pieces: { min: 3, max: 6 } },
};

/** Coins counted one by one, one coin forgotten or counted twice, cents or euros ignored. */
export function countingTraps(values: readonly number[]): number[] {
  const total = values.reduce((sum, value) => sum + value, 0);
  const smallest = Math.min(...values);
  const euros = values.filter((value) => value >= 100).reduce((sum, value) => sum + value, 0);
  return [
    total - smallest,
    total + smallest,
    values.length * 100,
    euros,
    total + 100,
    total - 100,
    total + 200,
    total + 500,
  ];
}

function countPurse(random: RandomSource, purse: Purse): ChoiceExercise {
  const count = randomInt(random, purse.pieces.min, purse.pieces.max);
  // Biggest first, as a child would sort the coins before counting.
  const values = Array.from({ length: count }, () => pick(random, purse.values)).sort((a, b) => b - a);
  const total = values.reduce((sum, value) => sum + value, 0);
  return {
    kind: 'choice',
    instruction: "Combien d'argent y a-t-il dans la tirelire ?",
    prompt: [money(values)],
    options: buildOptions(
      random,
      amountOption(total),
      countingTraps(values)
        .filter((trap) => trap > 0)
        .map(amountOption),
      4,
    ),
    correctOptionId: String(total),
    subject: values.join(' '),
  };
}

/** Paying with a note: how much change comes back? */
function change(random: RandomSource): ChoiceExercise {
  const note = pick(random, [500, 1000, 2000]);
  const price = randomInt(random, 2, note / 50 - 1) * 50;
  const answer = note - price;
  return {
    kind: 'choice',
    instruction: `Tu achètes un livre à ${spokenAmount(price)} et tu paies avec ce billet. Combien doit-on te rendre ?`,
    prompt: [money([note])],
    caption: `Prix : ${formatAmount(price)}`,
    options: buildOptions(
      random,
      amountOption(answer),
      [price, answer + 100, answer - 100, answer + 50, note + price]
        .filter((trap) => trap > 0 && trap !== answer)
        .map(amountOption),
      4,
    ),
    correctOptionId: String(answer),
    subject: `${note} ${price}`,
  };
}

export const moneyGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    return difficulty === 5 ? change(random) : countPurse(random, PURSES[difficulty]);
  },
};
