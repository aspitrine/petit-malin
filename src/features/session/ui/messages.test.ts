import { describe, expect, it } from 'vitest';

import type { Stars } from '@/features/progress/domain/progress';

import { summaryMessage } from './messages';

describe('summaryMessage', () => {
  it.each<readonly [Stars, string]>([
    [3, 'Extraordinaire ! Tu es un champion !'],
    [2, 'Très bien joué !'],
    [1, "Bravo d'avoir terminé ! On continue à s'entraîner ?"],
    [0, "Bravo d'avoir terminé ! On continue à s'entraîner ?"],
  ])('%i stars → %s', (stars, message) => {
    expect(summaryMessage(stars)).toBe(message);
  });
});
