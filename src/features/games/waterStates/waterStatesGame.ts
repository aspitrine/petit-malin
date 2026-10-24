import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';

import { WATER_INSTRUCTIONS, WATER_ITEMS } from './waterStatesItems';

export const waterStatesGenerator = createWordChoiceGenerator(WATER_ITEMS, (item) => WATER_INSTRUCTIONS[item.level]);
