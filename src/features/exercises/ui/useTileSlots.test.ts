import { describe, expect, it } from 'vitest';

import { dropInto, emptySlots, placeTile } from './useTileSlots';

describe('tile slots', () => {
  it('starts empty', () => {
    expect(emptySlots(3)).toEqual([null, null, null]);
  });

  it('drops a tile from the tray, sending the previous one back', () => {
    expect(dropInto([null, null], 4, 1)).toEqual([null, 4]);
    expect(dropInto([7, null], 4, 0)).toEqual([4, null]);
  });

  it('swaps two placed tiles, or moves one to an empty slot', () => {
    expect(dropInto([7, 4], 4, 0)).toEqual([4, 7]);
    expect(dropInto([7, null], 7, 1)).toEqual([null, 7]);
    expect(dropInto([7, 4], 7, 0)).toEqual([7, 4]);
  });

  it('takes a tile back to the tray', () => {
    expect(dropInto([7, 4], 7, null)).toEqual([null, 4]);
  });

  it('places a tapped tile in the first empty slot, if any', () => {
    expect(placeTile([7, null, null], 2)).toEqual([7, 2, null]);
    expect(placeTile([7, 2], 3)).toEqual([7, 2]);
  });
});
