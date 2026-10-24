import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';
import { capture } from '@/shared/test/assert';

import { variablesGenerator } from './variablesGame';

describe('variablesGenerator', () => {
  it.each(DIFFICULTIES)('asks for the value at the end of a program at level %i', (level) => {
    for (let seed = 1; seed <= 30; seed++) {
      const exercise = variablesGenerator.generate(level, createSeededRandom(seed));
      expect(exercise.options).toHaveLength(4);
      expect(exercise.prompt[0]?.kind).toBe('program');
      expect(Number(exercise.correctOptionId)).toBeGreaterThanOrEqual(0);
    }
  });

  it('runs both branches of the condition at level 5', () => {
    const exercise = variablesGenerator.generate(5, createSeededRandom(3));
    const program = exercise.prompt[0];
    const lines =
      program?.kind === 'program'
        ? program.lines.map((line) => line.tokens.map((token) => ('text' in token ? token.text : '')).join(' '))
        : [];
    const start = Number(capture(lines[0] ?? '', /billes ← (?<value>\d+)/)('value'));
    const limit = Number(capture(lines[2] ?? '', /billes > (?<value>\d+)/)('value'));
    const lost = Number(capture(lines[3] ?? '', /− (?<value>\d+)/)('value'));
    const added = Number(capture(lines[5] ?? '', /\+ (?<value>\d+)/)('value'));
    let billes = start;
    for (let turn = 0; turn < 3; turn++) billes = billes > limit ? billes - lost : billes + added;
    expect(exercise.correctOptionId).toBe(String(billes));
    expect(start).toBeLessThanOrEqual(limit);
    expect(start + added).toBeGreaterThan(limit);
  });
});
