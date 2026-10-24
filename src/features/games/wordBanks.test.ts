import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { type WordChoiceItem, wordChoicePools } from '@/features/exercises/domain/wordChoice';
import { DEFAULT_SESSION_OPTIONS } from '@/features/session/application/GameSessionService';

import { AFFIX_WORDS } from './affixes/affixWords';
import { COMPREHENSION_ITEMS } from './comprehension/comprehensionItems';
import { FIGURATIVE_ITEMS } from './figurative/figurativeItems';
import { FOOD_ITEMS } from './foodChains/foodChainItems';
import { FUNCTION_ITEMS } from './functions/functionItems';
import { HISTORY_ITEMS } from './history/historyItems';
import { HOMOPHONE_PLUS_SENTENCES } from './homophonesPlus/homophonesPlusSentences';
import { READING_ITEMS } from './readAndFind/readAndFindItems';
import { SENTENCE_KIND_ITEMS } from './sentenceKinds/sentenceKindItems';
import { SOLAR_ITEMS } from './solarSystem/solarSystemItems';
import { PLURAL_WORDS } from './trickyPlurals/pluralWords';
import { WATER_ITEMS } from './waterStates/waterStatesItems';
import { WORD_CLASS_ITEMS } from './wordClassesPlus/wordClassesPlusItems';

/** Room to ask something new every round, with some left over for the next session. */
const MIN_ITEMS_PER_LEVEL = DEFAULT_SESSION_OPTIONS.roundsPerSession + 3;

type Bank = readonly [name: string, items: readonly WordChoiceItem[], levels: readonly Difficulty[]];

const BANKS: readonly Bank[] = [
  ['homophones+', HOMOPHONE_PLUS_SENTENCES, DIFFICULTIES],
  ['tricky plurals', PLURAL_WORDS, DIFFICULTIES],
  ['affixes', AFFIX_WORDS, DIFFICULTIES],
  ['figurative', FIGURATIVE_ITEMS, DIFFICULTIES],
  ['word classes+', WORD_CLASS_ITEMS, DIFFICULTIES],
  ['functions', FUNCTION_ITEMS, DIFFICULTIES],
  ['sentence kinds', SENTENCE_KIND_ITEMS, DIFFICULTIES],
  ['water states', WATER_ITEMS, DIFFICULTIES],
  ['food chains', FOOD_ITEMS, DIFFICULTIES],
  ['solar system', SOLAR_ITEMS, DIFFICULTIES],
  ['history', HISTORY_ITEMS, DIFFICULTIES],
  ['reading', READING_ITEMS, [3, 4, 5]],
  ['comprehension', COMPREHENSION_ITEMS, DIFFICULTIES],
];

/** When a level always offers the same choices, no answer may come up so often that it can be guessed. */
const MAX_SAME_ANSWER = 0.6;

describe.each(BANKS)('%s bank', (_, items, levels) => {
  it('offers the answer and at least one other word, all different', () => {
    for (const item of items) {
      expect(item.choices).toContain(item.answer);
      expect(item.choices.length).toBeGreaterThanOrEqual(2);
      expect(new Set(item.choices).size).toBe(item.choices.length);
    }
  });

  it('never asks the same thing twice', () => {
    const captions = items.map((item) => item.caption);
    expect(new Set(captions).size).toBe(captions.length);
  });

  it('never reads the blank aloud', () => {
    for (const item of items) expect(item.spoken ?? '').not.toContain('___');
  });

  it.each(levels)('level %i does not always expect the same answer', (level) => {
    const pool = wordChoicePools(items)[level];
    const counts = new Map<string, number>();
    for (const item of pool) counts.set(item.answer, (counts.get(item.answer) ?? 0) + 1);
    expect(Math.max(...counts.values())).toBeLessThanOrEqual(pool.length * MAX_SAME_ANSWER);
  });

  it.each(levels)('level %i has enough questions for a session', (level) => {
    expect(wordChoicePools(items)[level].length).toBeGreaterThanOrEqual(MIN_ITEMS_PER_LEVEL);
  });
});
