import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';

import { FUNCTION_ITEMS } from './functionItems';
import { functionsGenerator } from './functionsGame';

describe('functionsGenerator', () => {
  it('names a group of the sentence', () => {
    for (const item of FUNCTION_ITEMS) expect(item.caption).toContain(item.group);
    const exercise = functionsGenerator.generate(1, createSeededRandom(4));
    expect(exercise.instruction).toMatch(/^Quelle est la fonction de « .+ » \?$/);
    expect(exercise.options.map((option) => option.id).sort()).toEqual(['COD', 'sujet']);
  });

  it('mixes every function at the last level', () => {
    expect(functionsGenerator.generate(5, createSeededRandom(4)).options).toHaveLength(5);
  });
});
