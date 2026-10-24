import { describe, expect, it } from 'vitest';

import { defined } from '@/shared/test/assert';

import { networkDemonstration } from './demonstration';

const networkAt = (index: number) => {
  const visual = networkDemonstration(
    [8, 3, 5],
    [
      { top: 0, bottom: 1 },
      { top: 1, bottom: 2 },
      { top: 0, bottom: 1 },
    ],
  )[index]?.visuals[0];
  if (visual?.kind !== 'network') throw new Error('Expected a network frame');
  return defined(visual.playback);
};

describe('network demonstration', () => {
  it('keeps the identity of each number through exchanges and leaves ordered pairs alone', () => {
    expect(networkAt(0).tokens).toEqual([
      { id: 0, value: 8, wire: 0 },
      { id: 1, value: 3, wire: 1 },
      { id: 2, value: 5, wire: 2 },
    ]);
    expect(networkAt(1).activeComparator).toBe(0);
    expect(networkAt(2).tokens).toEqual([
      { id: 0, value: 8, wire: 1 },
      { id: 1, value: 3, wire: 0 },
      { id: 2, value: 5, wire: 2 },
    ]);
    expect(networkAt(5).tokens).toEqual(networkAt(6).tokens);
    expect(networkAt(7).column).toBe(4);
    expect([...networkAt(7).tokens].sort((a, b) => a.wire - b.wire).map((token) => token.value)).toEqual([3, 5, 8]);
  });

  it('ignores a comparator with a missing wire', () => {
    const frames = networkDemonstration([2], [{ top: 0, bottom: 3 }]);
    expect(frames).toHaveLength(2);
    expect(defined(frames[1]).caption).toContain('2');
  });
});
