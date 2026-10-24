import { createWordChoiceGenerator, quoted } from '@/features/exercises/domain/wordChoice';

import { HOMOPHONE_PLUS_SENTENCES } from './homophonesPlusSentences';

/** CM1–CM2: ce/se → c'est/s'est → la/là/l'a → leur/leurs, quel/qu'elle → -er/-é. */
export const homophonesPlusGenerator = createWordChoiceGenerator(
  HOMOPHONE_PLUS_SENTENCES,
  (item) => `Complète avec ${quoted(item.choices)}.`,
);
