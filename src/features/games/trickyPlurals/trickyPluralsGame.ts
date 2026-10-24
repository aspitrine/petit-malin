import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';

import { PLURAL_WORDS } from './pluralWords';

export const trickyPluralsGenerator = createWordChoiceGenerator(PLURAL_WORDS, () => 'Écris le nom au pluriel.');
