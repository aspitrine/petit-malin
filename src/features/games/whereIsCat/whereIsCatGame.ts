import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { scene, type Place, type PictureId } from '@/shared/visual/visual';

import { namedOf, theNoun } from '../nurseryWords';

export const PLACE_WORDS: Record<Place, string> = {
  on: 'sur la table',
  under: 'sous la table',
  beside: 'à côté de la table',
  in: 'dans la boîte',
  front: 'devant la boîte',
  behind: 'derrière la boîte',
};

/** Places asked at each level: on / under first, the box later; then everything mixed. */
const PLACES: Record<Difficulty, readonly Place[]> = {
  1: ['on', 'under'],
  2: ['on', 'under', 'beside'],
  3: ['in', 'front', 'behind'],
  4: ['on', 'under', 'beside', 'in', 'front', 'behind'],
  5: ['on', 'under', 'beside', 'in', 'front', 'behind'],
};
const OPTION_COUNT: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 3, 4: 3, 5: 4 };

const ANIMALS: readonly PictureId[] = ['cat', 'dog', 'rabbit', 'mouse', 'bear', 'hen'];

/** "Où est le chat ?": spatial words, sur, sous, dans, devant, derrière, à côté. */
export const whereIsCatGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const animal = pick(random, ANIMALS);
    const places = PLACES[difficulty];
    const place = pick(random, places);
    const placeOption = (where: Place): ChoiceOption => ({
      id: where,
      display: scene(animal, where),
      accessibilityLabel: `${theNoun(namedOf(animal))} ${PLACE_WORDS[where]}`,
    });
    return {
      kind: 'choice',
      instruction: `Montre ${theNoun(namedOf(animal))} ${PLACE_WORDS[place]}.`,
      subject: place,
      prompt: [],
      options: buildOptions(
        random,
        placeOption(place),
        shuffle(
          random,
          places.filter((where) => where !== place),
        ).map(placeOption),
        OPTION_COUNT[difficulty],
      ),
      correctOptionId: place,
    };
  },
};
