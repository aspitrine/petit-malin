import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';

import { WORD_CLASS_ITEMS } from './wordClassesPlusItems';

export const wordClassesPlusGenerator = createWordChoiceGenerator(
  WORD_CLASS_ITEMS,
  (item) => `Quelle est la classe du mot « ${item.word} » ?`,
);
