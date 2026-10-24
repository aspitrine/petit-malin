import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '@/shared/lib/random';
import { PICTURES } from '@/shared/visual/visual';

import { readAndFindGenerator } from './readAndFindGame';
import { RIDDLES } from './readAndFindItems';

describe('readAndFindGenerator', () => {
  it('has enough riddles with four different pictures', () => {
    for (const riddles of [RIDDLES[1], RIDDLES[2]]) {
      expect(riddles.length).toBeGreaterThanOrEqual(8);
      for (const [, ...pictures] of riddles) {
        expect(new Set(pictures).size).toBe(4);
        for (const id of pictures) expect(PICTURES).toContain(id);
      }
    }
  });

  it('shows a riddle and pictures labelled by place', () => {
    const exercise = readAndFindGenerator.generate(1, createSeededRandom(3));
    expect(exercise.options.every((option) => option.display.kind === 'picture')).toBe(true);
    expect(exercise.options.map((option) => option.accessibilityLabel)).toEqual([
      'Image 1',
      'Image 2',
      'Image 3',
      'Image 4',
    ]);
  });

  it('then asks a question about a short text without reading the text', () => {
    const exercise = readAndFindGenerator.generate(4, createSeededRandom(3));
    expect(exercise.speech).toBe(exercise.instruction);
    expect(exercise.caption?.length).toBeGreaterThan(20);
  });
});
