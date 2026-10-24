import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numbered, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { reversed } from '@/shared/lib/collections';
import { randomInt, type RandomSource } from '@/shared/lib/random';
import { binary, text } from '@/shared/visual/visual';

/** Bits of `value` on `cards` cards, the biggest card first. */
export function bitsOf(value: number, cards: number): boolean[] {
  return Array.from({ length: cards }, (_, index) => Math.floor(value / 2 ** (cards - 1 - index)) % 2 === 1);
}

export const valueOf = (bits: readonly boolean[]): number =>
  bits.reduce((total, bit, index) => total + (bit ? 2 ** (bits.length - 1 - index) : 0), 0);

const written = (bits: readonly boolean[]): string => bits.map((bit) => (bit ? '1' : '0')).join('');

/** Mistakes: counting cards instead of dots, reading the cards backwards, one card forgotten. */
function mistakes(bits: readonly boolean[]): number[] {
  const value = valueOf(bits);
  return [
    bits.filter(Boolean).length,
    valueOf(reversed(bits)),
    value + 1,
    value - 1,
    value + 2 ** (bits.length - 1 - Math.max(0, bits.lastIndexOf(false))),
    2 ** bits.length - 1,
  ];
}

const cardsOption = (bits: readonly boolean[]): ChoiceOption => ({
  id: written(bits),
  display: binary(bits),
  accessibilityLabel: written(bits),
});

/** CS Unplugged's binary cards: a number is a row of cards, each face up (1) or down (0). */
export const binaryCardsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const cards = difficulty === 1 ? 3 : difficulty === 2 ? 4 : 5;
    const value = randomInt(random, 3, 2 ** cards - 2);
    const bits = bitsOf(value, cards);
    if (difficulty === 4) {
      const correct = cardsOption(bits);
      const distractors = [value + 1, value - 1, valueOf(reversed(bits)), value + 2, value - 2]
        .filter((other) => other > 0 && other < 2 ** cards)
        .map((other) => cardsOption(bitsOf(other, cards)));
      const options = buildOptions(random, correct, distractors, 3);
      return {
        kind: 'choice',
        instruction: `Quelles cartes faut-il retourner pour montrer ${value} points ?`,
        prompt: [],
        options: numbered(options, 'Cartes'),
        correctOptionId: correct.id,
        subject: String(value),
      };
    }
    const correct = numberOption(value);
    const distractors = mistakes(bits)
      .filter((other) => other >= 0 && other !== value)
      .map(numberOption);
    return {
      kind: 'choice',
      instruction:
        difficulty === 5
          ? `Le nombre ${written(bits)} est écrit en binaire. Combien vaut-il ?`
          : 'Combien de points en tout ?',
      prompt: difficulty === 5 ? [text(written(bits)), binary(bitsOf(2 ** cards - 1, cards))] : [binary(bits)],
      options: buildOptions(random, correct, distractors, 4),
      correctOptionId: correct.id,
      subject: String(value),
    };
  },
};
