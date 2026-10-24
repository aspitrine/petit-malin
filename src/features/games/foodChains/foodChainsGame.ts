import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';

import { FOOD_INSTRUCTIONS, FOOD_ITEMS } from './foodChainItems';

export const foodChainsGenerator = createWordChoiceGenerator(FOOD_ITEMS, (item) => FOOD_INSTRUCTIONS[item.level]);
