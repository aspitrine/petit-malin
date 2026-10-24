import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';

import { SENTENCE_KIND_INSTRUCTIONS, SENTENCE_KIND_ITEMS } from './sentenceKindItems';

export const sentenceKindsGenerator = createWordChoiceGenerator(
  SENTENCE_KIND_ITEMS,
  (item) => SENTENCE_KIND_INSTRUCTIONS[item.level],
);
