import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { craneGenerator, craneLines, operate, type CraneCommand } from './craneGame';

describe('craneGenerator', () => {
  it('moves the top crate', () => {
    expect(
      operate({ stacks: [['red', 'blue'], [], []], crane: 0 }, [
        { op: 'take' },
        { op: 'move', side: 'right' },
        { op: 'drop' },
      ]),
    ).toEqual({
      stacks: [['red'], ['blue'], []],
      crane: 1,
    });
  });

  it.each<readonly [string, CraneCommand[]]>([
    ['take from an empty pile', [{ op: 'move', side: 'right' }, { op: 'take' }]],
    ['take twice', [{ op: 'take' }, { op: 'take' }]],
    ['drop nothing', [{ op: 'drop' }]],
    ['leave the yard', [{ op: 'move', side: 'left' }]],
    ['keep a crate', [{ op: 'take' }]],
  ])('refuses to %s', (_, commands) => {
    expect(operate({ stacks: [['red', 'blue'], [], []], crane: 0 }, commands)).toBeNull();
  });

  it('refuses to pile too high', () => {
    expect(
      operate({ stacks: [['red'], ['red', 'red', 'red', 'red']], crane: 0 }, [
        { op: 'take' },
        { op: 'move', side: 'right' },
        { op: 'drop' },
      ]),
    ).toBeNull();
  });

  it('indents the body of a loop', () => {
    expect(
      craneLines([{ op: 'repeat', times: 2, body: [{ op: 'take' }, { op: 'drop' }] }]).map((line) => line.indent),
    ).toEqual([0, 1, 1]);
  });

  it.each(DIFFICULTIES)('offers three different results at level %i', (level) => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = craneGenerator.generate(level, createSeededRandom(seed));
      expect(new Set(exercise.options.map((option) => option.id)).size).toBe(3);
    }
  });
});
