import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import { counted, formatDecimal } from '@/shared/lib/text';

interface Question {
  readonly instruction: string;
  readonly caption?: string;
  readonly answer: number;
  readonly unit: string;
  /** The additive mistake ("2 more people, 2 more eggs") comes first. */
  readonly traps: readonly number[];
}

interface Recipe {
  readonly dish: string;
  readonly ingredient: string;
  /** Singular and plural of the ingredient's unit ("œuf"), or a symbol ("g"). */
  readonly unit: readonly [string, string];
}

const RECIPES: readonly Recipe[] = [
  { dish: 'crêpes', ingredient: "d'œufs", unit: ['œuf', 'œufs'] },
  { dish: 'gâteaux', ingredient: 'de farine', unit: ['g', 'g'] },
  { dish: 'cookies', ingredient: 'de chocolat', unit: ['g', 'g'] },
  { dish: 'gaufres', ingredient: 'de lait', unit: ['cL', 'cL'] },
];

const amount = (value: number, unit: readonly [string, string]) => counted(value, unit[0], unit[1]);

/** "Pour 4 crêpes, il faut 2 œufs. Combien d'œufs pour 12 crêpes ?" — times 2, 3, 4 or 5. */
function multiply(random: RandomSource): Question {
  const recipe = pick(random, RECIPES);
  const portions = randomInt(random, 2, 6);
  const quantity =
    recipe.unit[0] === 'g' || recipe.unit[0] === 'cL' ? randomInt(random, 2, 9) * 10 : randomInt(random, 1, 4);
  const factor = randomInt(random, 2, 5);
  const answer = quantity * factor;
  return {
    instruction: `Pour ${portions} ${recipe.dish}, il faut ${amount(quantity, recipe.unit)}. Combien ${recipe.ingredient} pour ${portions * factor} ${recipe.dish} ?`,
    answer,
    unit: recipe.unit[1],
    traps: [quantity + portions * (factor - 1), quantity * (factor + 1), quantity + factor],
  };
}

interface Purchase {
  readonly item: string;
  readonly items: string;
}

const PURCHASES: readonly Purchase[] = [
  { item: 'cahier', items: 'cahiers' },
  { item: 'stylo', items: 'stylos' },
  { item: 'croissant', items: 'croissants' },
  { item: 'ticket de bus', items: 'tickets de bus' },
];

/** "3 cahiers coûtent 6 €. Combien coûtent 5 cahiers ?" — through the price of one. */
function unitPrice(random: RandomSource): Question {
  const purchase = pick(random, PURCHASES);
  const price = randomInt(random, 2, 9);
  const count = randomInt(random, 2, 5);
  const asked = randomInt(random, count + 1, 10);
  const answer = price * asked;
  return {
    instruction: `${count} ${purchase.items} coûtent ${price * count} €. Combien coûtent ${asked} ${purchase.items} ?`,
    answer,
    unit: '€',
    traps: [price * count + (asked - count), price * count * asked, answer + price],
  };
}

/** "Pour 4 personnes, 200 g. Pour 6 personnes ?" → 300 g: half of 4, plus 4 (linearity). */
function combine(random: RandomSource): Question {
  const recipe = pick(
    random,
    RECIPES.filter((candidate) => candidate.unit[0] === 'g'),
  );
  const people = pick(random, [2, 4]);
  const perPerson = randomInt(random, 2, 9) * 25;
  const asked = people + people / 2 + (pick(random, [0, 1]) === 0 ? 0 : people);
  const answer = perPerson * asked;
  return {
    instruction: `Pour ${people} personnes, il faut ${perPerson * people} g ${recipe.ingredient}. Combien en faut-il pour ${asked} personnes ?`,
    answer,
    unit: 'g',
    traps: [perPerson * people + (asked - people), perPerson * people * 2, answer + perPerson, answer - perPerson],
  };
}

/** A table "2 kg → 7 €, 6 kg → ? €": the multiplying coefficient between the lines. */
function table(random: RandomSource): Question {
  const coefficient = randomInt(random, 2, 9);
  const small = randomInt(random, 2, 5);
  const factor = randomInt(random, 2, 4);
  const answer = coefficient * small * factor;
  return {
    instruction: 'Les pommes sont vendues au même prix le kilo. Combien coûtent les pommes ?',
    caption: `${small} kg → ${coefficient * small} €   ·   ${small * factor} kg → ? €`,
    answer,
    unit: '€',
    traps: [coefficient * small + small * (factor - 1), coefficient * small * factor * 2, answer - coefficient],
  };
}

/** 50 %, 25 % and 10 % of an amount: half, a quarter, a tenth. */
function percent(random: RandomSource): Question {
  const rate = pick(random, [50, 25, 10]);
  const price = rate === 10 ? randomInt(random, 2, 15) * 10 : randomInt(random, 2, 25) * 4;
  const answer = (price * rate) / 100;
  return {
    instruction: `Un jeu coûte ${price} €. Il y a ${rate} % de réduction. Combien d'euros économise-t-on ?`,
    answer,
    unit: '€',
    traps: [price - answer, rate, price / (rate === 50 ? 4 : 2), answer * 2],
  };
}

type Draw = (random: RandomSource) => Question;

/** Multiply a recipe, go through one, combine, read a table, then percentages (CM1 → CM2). */
export const PROPORTIONALITY_LEVELS: Record<Difficulty, { readonly draws: readonly Draw[]; readonly options: number }> =
  {
    1: { draws: [multiply], options: 3 },
    2: { draws: [unitPrice], options: 3 },
    3: { draws: [combine], options: 4 },
    4: { draws: [table], options: 4 },
    5: { draws: [percent], options: 4 },
  };

export const proportionalityGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = PROPORTIONALITY_LEVELS[difficulty];
    const question = pick(random, level.draws)(random);
    const option = (value: number) => textOption(`${formatDecimal(value)} ${question.unit}`);
    const neighbours = [1, 2, 3].flatMap((delta) => [question.answer + delta, question.answer - delta]);
    const correct = option(question.answer);
    return {
      kind: 'choice',
      instruction: question.instruction,
      prompt: [],
      ...(question.caption === undefined ? {} : { caption: question.caption }),
      options: buildOptions(
        random,
        correct,
        [...question.traps, ...neighbours].filter((value) => value > 0).map(option),
        level.options,
      ),
      correctOptionId: correct.id,
      subject: `${question.instruction} ${question.caption ?? ''}`,
    };
  },
};
