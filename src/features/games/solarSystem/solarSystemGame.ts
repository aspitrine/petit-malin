import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';

import { SOLAR_ITEMS } from './solarSystemItems';

export const solarSystemGenerator = createWordChoiceGenerator(SOLAR_ITEMS, () => 'Choisis la bonne réponse.');
