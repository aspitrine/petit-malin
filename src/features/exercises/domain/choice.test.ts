import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';
import { text } from '@/shared/visual/visual';

import { buildOptions, numberOption, textOption } from './choice';

const option = (id: string) => ({ id, display: text(id), accessibilityLabel: id });

describe('buildOptions', () => {
  it('returns `count` options including the correct one', () => {
    const result = buildOptions(createSeededRandom(1), option('a'), [option('b'), option('c'), option('d')], 3);
    expect(result).toHaveLength(3);
    expect(result.map((o) => o.id)).toContain('a');
  });

  it('keeps distractors in the given priority order', () => {
    const result = buildOptions(createSeededRandom(1), option('a'), [option('b'), option('c'), option('d')], 2);
    expect(result.map((o) => o.id).toSorted()).toEqual(['a', 'b']);
  });

  it('removes duplicates and copies of the correct answer', () => {
    const result = buildOptions(
      createSeededRandom(1),
      option('a'),
      [option('a'), option('b'), option('b'), option('c')],
      3,
    );
    expect(result.map((o) => o.id).toSorted()).toEqual(['a', 'b', 'c']);
  });

  it('throws when there are not enough distractors', () => {
    expect(() => buildOptions(createSeededRandom(1), option('a'), [option('a'), option('b')], 3)).toThrow(
      'Not enough distractors',
    );
  });
});

describe('numberOption', () => {
  it('uses the number as id, display and label', () => {
    expect(numberOption(7)).toEqual({ id: '7', display: { kind: 'text', text: '7' }, accessibilityLabel: '7' });
  });
});

describe('textOption', () => {
  it('uses the spelling as id, display and label', () => {
    expect(textOption('à')).toEqual({ id: 'à', display: { kind: 'text', text: 'à' }, accessibilityLabel: 'à' });
  });
});
