import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';

import { FIGURATIVE_INSTRUCTIONS, FIGURATIVE_ITEMS } from './figurativeItems';

export const figurativeGenerator = createWordChoiceGenerator(
  FIGURATIVE_ITEMS,
  (item) => FIGURATIVE_INSTRUCTIONS[item.level],
);
