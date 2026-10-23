import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, sample, type RandomSource } from '@/shared/lib/random';
import { picture, type PictureId } from '@/shared/visual/visual';

export interface ItemFamily {
  readonly name: string;
  readonly items: readonly { readonly picture: PictureId; readonly name: string }[];
}

export const FAMILIES: readonly ItemFamily[] = [
  {
    name: 'fruits',
    items: [
      { picture: 'apple', name: 'pomme' },
      { picture: 'banana', name: 'banane' },
      { picture: 'strawberry', name: 'fraise' },
      { picture: 'orange', name: 'orange' },
      { picture: 'pineapple', name: 'ananas' },
      { picture: 'grapes', name: 'raisin' },
      { picture: 'pear', name: 'poire' },
      { picture: 'cherries', name: 'cerises' },
    ],
  },
  {
    name: 'animaux',
    items: [
      { picture: 'cat', name: 'chat' },
      { picture: 'dog', name: 'chien' },
      { picture: 'rabbit', name: 'lapin' },
      { picture: 'cow', name: 'vache' },
      { picture: 'horse', name: 'cheval' },
      { picture: 'mouse', name: 'souris' },
      { picture: 'pig', name: 'cochon' },
      { picture: 'frog', name: 'grenouille' },
    ],
  },
  {
    name: 'véhicules',
    items: [
      { picture: 'car', name: 'voiture' },
      { picture: 'bike', name: 'vélo' },
      { picture: 'plane', name: 'avion' },
      { picture: 'boat', name: 'bateau' },
      { picture: 'rocket', name: 'fusée' },
      { picture: 'bus', name: 'bus' },
      { picture: 'train', name: 'train' },
      { picture: 'tractor', name: 'tracteur' },
    ],
  },
  {
    name: 'météo',
    items: [
      { picture: 'sun', name: 'soleil' },
      { picture: 'moon', name: 'lune' },
      { picture: 'cloud', name: 'nuage' },
      { picture: 'rainbow', name: 'arc-en-ciel' },
      { picture: 'snowflake', name: 'flocon' },
      { picture: 'lightning', name: 'éclair' },
      { picture: 'rain', name: 'pluie' },
    ],
  },
];

const SAME_FAMILY_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 6 };

const itemOption = (item: ItemFamily['items'][number]): ChoiceOption => ({
  id: item.picture,
  display: picture(item.picture),
  accessibilityLabel: item.name,
});

export const oddOneOutGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const family = pick(random, FAMILIES);
    const intruderFamily = pick(
      random,
      FAMILIES.filter((candidate) => candidate !== family),
    );
    const intruder = pick(random, intruderFamily.items);
    const members = sample(random, family.items, SAME_FAMILY_COUNT[difficulty]);

    return {
      kind: 'choice',
      instruction: "Trouve l'intrus : celui qui n'est pas de la même famille !",
      prompt: [],
      options: buildOptions(random, itemOption(intruder), members.map(itemOption), members.length + 1),
      correctOptionId: intruder.picture,
    };
  },
};
