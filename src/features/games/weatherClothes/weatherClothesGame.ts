import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, sample, type RandomSource } from '@/shared/lib/random';
import { drawing, picture, type PictureId, type Visual } from '@/shared/visual/visual';

interface Clothing {
  readonly id: string;
  readonly display: Visual;
  readonly name: string;
}

const clothing = (id: string, display: Visual, name: string): Clothing => ({ id, display, name });

export const WEATHERS: readonly {
  readonly picture: PictureId;
  readonly sentence: string;
  readonly clothes: readonly Clothing[];
}[] = [
  {
    picture: 'sun',
    sentence: 'Il fait chaud et il y a du soleil.',
    clothes: [
      clothing('sunglasses', drawing('sunglasses'), 'des lunettes de soleil'),
      clothing('cap', drawing('cap'), 'une casquette'),
      clothing('swimsuit', drawing('swimsuit'), 'un maillot de bain'),
    ],
  },
  {
    picture: 'rain',
    sentence: 'Il pleut.',
    clothes: [
      clothing('umbrella', picture('umbrella'), 'un parapluie'),
      clothing('boots', drawing('boots'), 'des bottes'),
    ],
  },
  {
    picture: 'snowflake',
    sentence: 'Il neige, il fait très froid.',
    clothes: [clothing('bonnet', drawing('bonnet'), 'un bonnet'), clothing('scarf', drawing('scarf'), 'une écharpe')],
  },
];

const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 2, 3: 3, 4: 3, 5: 3 };

const clothingOption = (item: Clothing): ChoiceOption => ({
  id: item.id,
  display: item.display,
  accessibilityLabel: item.name,
});

/** Dress the bear for the weather: sunglasses in the sun, boots in the rain, a bonnet in the snow. */
export const weatherClothesGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const weather = pick(random, WEATHERS);
    const item = pick(random, weather.clothes);
    const others = sample(
      random,
      WEATHERS.filter((other) => other !== weather).flatMap((other) => other.clothes),
      OPTION_COUNT[difficulty] - 1,
    );
    return {
      kind: 'choice',
      instruction: `${weather.sentence} Que met l'ours pour sortir ?`,
      subject: `${weather.picture}-${item.id}`,
      prompt: [picture(weather.picture), picture('bear')],
      options: buildOptions(random, clothingOption(item), others.map(clothingOption), OPTION_COUNT[difficulty]),
      correctOptionId: item.id,
    };
  },
};
