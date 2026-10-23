import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { at, last, type Defined } from '@/shared/lib/collections';
import { pick, sample, shuffle, type RandomSource } from '@/shared/lib/random';
import { shape, symbol, type ShapeKind, type Tint } from '@/shared/visual/visual';

export interface SequenceSymbol {
  readonly id: string;
  readonly shape: ShapeKind;
  readonly tint: Tint;
  readonly name: string;
}

/** Shape and colour both differ between symbols: the pattern stays readable for colour-blind children. */
export const SEQUENCE_SYMBOLS: readonly SequenceSymbol[] = [
  { id: 'circle-red', shape: 'circle', tint: 'red', name: 'rond rouge' },
  { id: 'square-blue', shape: 'square', tint: 'blue', name: 'carré bleu' },
  { id: 'triangle-green', shape: 'triangle', tint: 'green', name: 'triangle vert' },
  { id: 'star-yellow', shape: 'star', tint: 'yellow', name: 'étoile jaune' },
  { id: 'heart-pink', shape: 'heart', tint: 'pink', name: 'cœur rose' },
  { id: 'diamond-orange', shape: 'diamond', tint: 'orange', name: 'losange orange' },
  { id: 'circle-purple', shape: 'circle', tint: 'purple', name: 'rond violet' },
  { id: 'square-green', shape: 'square', tint: 'green', name: 'carré vert' },
];

/** Each letter is a distinct symbol; the pattern is repeated to form the sequence. */
export const SEQUENCE_PATTERNS: Record<Difficulty, readonly string[]> = {
  1: ['AB'],
  2: ['AAB', 'ABB'],
  3: ['ABC', 'ABAC'],
  4: ['AABB', 'ABCD', 'ABBC'],
  5: ['AABCC', 'ABCBA', 'ABCDE'],
};

const OPTION_COUNT: Record<Difficulty, number> = { 1: 3, 2: 3, 3: 3, 4: 4, 5: 4 };
const REPETITIONS = 3;

const symbolOption = (item: SequenceSymbol): ChoiceOption => ({
  id: item.id,
  display: shape(item.shape, item.tint),
  accessibilityLabel: item.name,
});

/** Repeats `pattern` (a string of letters such as "AAB") over `length` items, one symbol per distinct letter. */
export function expandPattern<T extends Defined>(
  pattern: string,
  symbols: ReadonlyMap<string, T>,
  length: number,
): T[] {
  return Array.from({ length }, (_, index) => {
    const letter = pattern.charAt(index % pattern.length);
    const found = symbols.get(letter);
    if (found === undefined) throw new Error(`No symbol for letter "${letter}"`);
    return found;
  });
}

export const sequenceGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const pattern = pick(random, SEQUENCE_PATTERNS[difficulty]);
    const letters = [...new Set(pattern)];
    const chosen = sample(random, SEQUENCE_SYMBOLS, letters.length);
    const symbols = new Map(letters.map((letter, index) => [letter, at(chosen, index)]));
    const sequence = expandPattern(pattern, symbols, pattern.length * REPETITIONS);
    const answer = last(sequence);

    const fromPattern = chosen.filter((item) => item !== answer);
    const others = shuffle(
      random,
      SEQUENCE_SYMBOLS.filter((item) => !chosen.includes(item)),
    );

    return {
      kind: 'choice',
      instruction: "Qu'est-ce qui vient après ?",
      prompt: [...sequence.slice(0, -1).map((item) => shape(item.shape, item.tint)), symbol('unknown')],
      options: buildOptions(
        random,
        symbolOption(answer),
        [...fromPattern, ...others].map(symbolOption),
        OPTION_COUNT[difficulty],
      ),
      correctOptionId: answer.id,
    };
  },
};
