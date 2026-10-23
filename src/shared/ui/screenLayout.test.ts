import { describe, expect, it } from 'vitest';

import { fitScreen, fitWidth } from './screenLayout';

describe('fitScreen', () => {
  it.each<readonly [number, number, number]>([
    [320, 568, 1100],
    [390, 844, 1300],
    [820, 1180, 1600],
    [1180, 820, 1200],
  ])('keeps all content inside a %i × %i viewport', (width, height, contentHeight) => {
    const fitted = fitScreen({ width, height }, contentHeight);
    expect(fitted.width * fitted.scale).toBeLessThanOrEqual(width);
    expect(contentHeight * fitted.scale).toBeLessThanOrEqual(height + 0.001);
    expect(fitted.scale).toBeGreaterThan(0);
  });

  it('keeps the original size when everything fits, without stretching on tablets', () => {
    expect(fitScreen({ width: 1366, height: 1024 }, 600)).toEqual({ width: 960, scale: 1 });
  });

  it('waits for layout measurements before fitting', () => {
    expect(fitScreen({ width: 0, height: 0 }, 0)).toEqual({ width: 368, scale: 1 });
    expect(fitScreen({ width: 390, height: 844 }, 0).scale).toBe(1);
  });
});

describe('fitWidth', () => {
  it('only shrinks the content to the width of narrow phones', () => {
    expect(fitWidth({ width: 320, height: 568 })).toEqual({ width: 368, scale: 320 / 368 });
    expect(fitWidth({ width: 390, height: 300 })).toEqual({ width: 390, scale: 1 });
    expect(fitWidth({ width: 0, height: 0 })).toEqual({ width: 368, scale: 1 });
  });
});
