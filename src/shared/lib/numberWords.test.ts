import { describe, expect, it } from 'vitest';

import { numberInWords } from './numberWords';

describe('numberInWords', () => {
  it.each<readonly [number, string]>([
    [0, 'zéro'],
    [7, 'sept'],
    [16, 'seize'],
    [17, 'dix-sept'],
    [20, 'vingt'],
    [21, 'vingt-et-un'],
    [34, 'trente-quatre'],
    [61, 'soixante-et-un'],
    [70, 'soixante-dix'],
    [71, 'soixante-et-onze'],
    [77, 'soixante-dix-sept'],
    [80, 'quatre-vingts'],
    [81, 'quatre-vingt-un'],
    [90, 'quatre-vingt-dix'],
    [99, 'quatre-vingt-dix-neuf'],
    [100, 'cent'],
    [101, 'cent-un'],
    [200, 'deux-cents'],
    [280, 'deux-cent-quatre-vingts'],
    [305, 'trois-cent-cinq'],
    [1000, 'mille'],
    [1001, 'mille-un'],
    [2000, 'deux-mille'],
    [80_000, 'quatre-vingt-mille'],
    [200_000, 'deux-cent-mille'],
    [345_612, 'trois-cent-quarante-cinq-mille-six-cent-douze'],
    [1_000_000, 'un-million'],
    [3_040_500, 'trois-millions-quarante-mille-cinq-cents'],
    [80_000_000, 'quatre-vingts-millions'],
    [200_000_000, 'deux-cents-millions'],
    [2_000_000_001, 'deux-milliards-un'],
    [1_000_000_000, 'un-milliard'],
  ])('writes %i as %s', (value, words) => {
    expect(numberInWords(value)).toBe(words);
  });
});
