import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';

import { COMPREHENSION_ITEMS } from './comprehensionItems';

export const comprehensionGenerator = createWordChoiceGenerator(COMPREHENSION_ITEMS, (item) => item.question);
