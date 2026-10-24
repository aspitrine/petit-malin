import { createWordChoiceGenerator } from '@/features/exercises/domain/wordChoice';

import { HISTORY_INSTRUCTIONS, HISTORY_ITEMS } from './historyItems';

export const historyGenerator = createWordChoiceGenerator(HISTORY_ITEMS, (item) => HISTORY_INSTRUCTIONS[item.level]);
