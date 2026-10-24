import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';

import { FUNCTION_ITEMS } from './functionItems';

export const functionsGenerator = createWordChoiceGenerator(
  FUNCTION_ITEMS,
  (item) => `Quelle est la fonction de « ${item.group} » ?`,
);
