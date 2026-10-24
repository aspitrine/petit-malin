import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';

import { figurativeGenerator } from './figurativeGame';

describe('figurativeGenerator', () => {
  it('explains expressions first', () => {
    const exercise = figurativeGenerator.generate(1, createSeededRandom(2));
    expect(exercise.instruction).toBe('Que veut dire cette expression ?');
    expect(exercise.options).toHaveLength(3);
  });

  it('asks for the proper or figurative sense', () => {
    const exercise = figurativeGenerator.generate(3, createSeededRandom(2));
    expect(exercise.options.map((option) => option.id).sort()).toEqual(['sens figuré', 'sens propre']);
  });

  it('asks for the register of a word, then the odd one out of a lexical field', () => {
    expect(figurativeGenerator.generate(4, createSeededRandom(2)).options).toHaveLength(3);
    const field = figurativeGenerator.generate(5, createSeededRandom(2));
    expect(field.caption).toMatch(/^Le champ lexical : /);
    expect(field.options).toHaveLength(4);
  });
});
