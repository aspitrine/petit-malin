import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { applyRule, colorRulesGenerator, ruleLines, type ColorRule } from './colorRulesGame';

const rule: ColorRule = { times: 3, when: { red: 'down', blue: 'up' }, otherwise: 'right' };

describe('colorRulesGenerator', () => {
  it('follows the colour of each cell', () => {
    const trail = applyRule(rule, [{ col: 1, row: 1, tint: 'red' }], { col: 0, row: 1 });
    expect(trail).toEqual([
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 1, row: 2 },
      { col: 2, row: 2 },
    ]);
    expect(applyRule(rule, [], { col: 5, row: 0 })).toBeNull();
  });

  it('writes one line per colour, then "sinon"', () => {
    expect(ruleLines(rule).map((line) => line.tokens[0])).toEqual([
      { kind: 'keyword', text: 'Répète 3 fois' },
      { kind: 'keyword', text: 'si' },
      { kind: 'keyword', text: 'si' },
      { kind: 'keyword', text: 'sinon' },
    ]);
  });

  it.each(DIFFICULTIES)('asks where the robot goes or which rule works at level %i', (level) => {
    const subjects = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = colorRulesGenerator.generate(level, createSeededRandom(seed));
      expect(exercise.options).toHaveLength(3);
      subjects.add(exercise.subject ?? '');
    }
    expect(subjects.size).toBe(20);
  });
});
