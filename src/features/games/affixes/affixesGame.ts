import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';

import { AFFIX_INSTRUCTIONS, AFFIX_WORDS } from './affixWords';

export const affixesGenerator = createWordChoiceGenerator(AFFIX_WORDS, (item) => AFFIX_INSTRUCTIONS[item.level]);
